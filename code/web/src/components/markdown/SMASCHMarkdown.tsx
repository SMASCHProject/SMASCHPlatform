import ReactMarkdown from 'react-markdown';
import { openInNewTab } from '../../utils';
import { Body1Link } from '../../styles';
import rehypeRaw from 'rehype-raw';

type Props = {
    markdownText: string;
};

const SMASCHMarkdown = ({ markdownText }: Props) => {
    const renderLink = ({
        href,
        children
    }: React.DetailedHTMLProps<
        React.AnchorHTMLAttributes<HTMLAnchorElement>,
        HTMLAnchorElement
    >) => {
        return (
            <Body1Link withUnderline onClick={() => href && openInNewTab(href)}>
                {children}
            </Body1Link>
        );
    };

    return (
        <ReactMarkdown rehypePlugins={[rehypeRaw]} components={{ a: renderLink }}>
            {markdownText}
        </ReactMarkdown>
    );
};

export { SMASCHMarkdown };
