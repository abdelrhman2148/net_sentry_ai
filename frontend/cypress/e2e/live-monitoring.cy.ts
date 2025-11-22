describe('Live Monitoring Flow', () => {
    beforeEach(() => {
        cy.login();
    });

    it('should display dashboard components', () => {
        cy.contains('Dashboard').should('be.visible');
        cy.contains('Live Monitor').should('be.visible');
    });

    it('should start live monitoring', () => {
        cy.contains('button', 'Start Monitoring').click();

        // Wait for monitoring to start
        cy.wait(2000);

        // Should show stop button
        cy.contains('button', 'Stop Monitoring').should('be.visible');
    });

    it('should display packet statistics', () => {
        cy.contains('button', 'Start Monitoring').click();
        cy.wait(3000);

        // Check for packet count or statistics
        cy.contains(/Packets|Traffic|Statistics/i).should('be.visible');
    });

    it('should stop live monitoring', () => {
        cy.contains('button', 'Start Monitoring').click();
        cy.wait(2000);
        cy.contains('button', 'Stop Monitoring').click();

        // Should show start button again
        cy.contains('button', 'Start Monitoring').should('be.visible');
    });

    it('should display 3D network topology when packets are captured', () => {
        cy.contains('button', 'Start Monitoring').click();
        cy.wait(5000);

        // Check for 3D topology container
        cy.contains('3D Network Topology').should('be.visible');
    });
});
