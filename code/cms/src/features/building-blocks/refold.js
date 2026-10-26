'use strict';

/**
 * Folds a mutation back from the addressed level up to the `content` array.
 *
 * This replaces the six to ten `.map((item, i) => i === index ? updated[localeIndex] : item)`
 * blocks that each of the 15 services carried. Copy-on-write throughout: the input is never
 * altered. One of the services patched the post in place (`post.isApproved = true`) on the object
 * still hanging in `tab.content`.
 */

/**
 * Replaces the node at the end of the hop path with the result of `mutate`.
 *
 * @param {Object} node
 * @param {Array<{field: string, index: number}>} hops
 * @param {(node: Object) => Object} mutate
 * @returns {Object}
 */
const replaceIn = (node, hops, mutate) => {
    if (hops.length === 0) return mutate(node);

    const [hop, ...rest] = hops;
    return {
        ...node,
        [hop.field]: (node[hop.field] ?? []).map((item, index) =>
            index === hop.index ? replaceIn(item, rest, mutate) : item
        )
    };
};

/**
 * Applies the operation to a `content` array and returns a new one.
 *
 * @param {Object} args
 * @param {Array<Object>} args.content  One locale's content array.
 * @param {number} args.blockIndex      Position of the block in *that* locale.
 * @param {import('./locate').Address} args.address
 * @param {import('./ops').Op} args.op
 * @param {import('./registry').BlockSpec} args.spec
 * @returns {Array<Object>}
 */
const applyOp = ({ content, blockIndex, address, op, spec }) => {
    const updatedBlock = replaceIn(content[blockIndex], address.hops, (owner) => ({
        ...owner,
        [address.fieldName]: op.apply(owner?.[address.fieldName], address.itemIndex)
    }));

    // `isTogether` is derived anew on every write, the same way for the main locale and every
    // localization. 10 of the 15 handlers used to do this, most of them only on the localized
    // branch, which made the value drift apart between languages.
    const withDerived = spec.isTogetherFrom
        ? { ...updatedBlock, isTogether: (updatedBlock[spec.isTogetherFrom] ?? []).length === 1 }
        : updatedBlock;

    return content.map((block, index) => (index === blockIndex ? withDerived : block));
};

module.exports = { replaceIn, applyOp };
