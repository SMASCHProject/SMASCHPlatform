import { expectNoViolations, renderWithProviders, screen } from '../../tests';
import { TabBar } from './TabBar';

const renderTabs = (count: number, preopenedTab?: number) =>
    renderWithProviders(
        <TabBar
            tabHeadlines={Array.from({ length: count }, (_, i) => `Tab ${i + 1}`)}
            tabContents={Array.from({ length: count }, (_, i) => (
                <div key={i}>Content {i + 1}</div>
            ))}
            preopenedTab={preopenedTab}
        />
    );

describe('TabBar', () => {
    /**
     * The regression this guards against: every tab used to carry a hardcoded `tabIndex={0}`, which
     * overrode MUI's roving tabindex. That put all tabs into the tab order individually instead of
     * making the tab set a single stop navigated with the arrow keys.
     */
    it('keeps the roving tabindex -- only the selected tab is in the tab order', () => {
        renderTabs(3, 1);

        const tabs = screen.getAllByRole('tab');
        expect(tabs.map((tab) => tab.getAttribute('tabindex'))).toEqual(['-1', '0', '-1']);
    });

    it('exposes the tab set as a tablist with the selected state', () => {
        renderTabs(3, 1);

        expect(screen.getByRole('tablist')).not.toBeNull();
        expect(screen.getByRole('tab', { selected: true }).textContent).toBe('Tab 2');
    });

    it('ties the panel to its tab in both directions', () => {
        renderTabs(3, 1);

        const panel = screen.getByRole('tabpanel');
        const selectedTab = screen.getByRole('tab', { selected: true });

        expect(panel.getAttribute('aria-labelledby')).toBe(selectedTab.getAttribute('id'));
        expect(selectedTab.getAttribute('aria-controls')).toBe(panel.getAttribute('id'));
    });

    it('gives nested tab bars distinct ids', () => {
        // The protopractice detail page renders a subtab bar inside a tab bar; hardcoded ids would
        // collide and point the panel at the wrong tab.
        renderTabs(2);
        renderTabs(2);

        const panelIds = screen.getAllByRole('tabpanel').map((p) => p.getAttribute('id'));
        expect(panelIds).toHaveLength(2);
        expect(panelIds[0]).not.toBe(panelIds[1]);
    });

    it('renders no tab roles for a single content -- a tabpanel without a tablist would dangle', () => {
        renderTabs(1);

        expect(screen.queryByRole('tablist')).toBeNull();
        expect(screen.queryByRole('tabpanel')).toBeNull();
        expect(screen.getByText('Content 1')).not.toBeNull();
    });

    it('has no axe violations', async () => {
        const { container } = renderTabs(3, 1);
        await expectNoViolations(container);
    });
});
