// Cypress E2E test for NetSentry AI authentication flow

describe('Authentication Flow', () => {
    beforeEach(() => {
        cy.visit('/');
    });

    it('should display login page', () => {
        cy.contains('NetSentry AI').should('be.visible');
    });

    it('should allow user registration', () => {
        cy.get('input[name="username"]').type('testuser');
        cy.get('input[name="email"]').type('test@example.com');
        cy.get('input[name="password"]').type('password123');
        cy.get('button[type="submit"]').click();

        // Should redirect or show success message
        cy.url().should('include', '/dashboard');
    });

    it('should allow user login', () => {
        cy.get('input[name="username"]').type('testuser');
        cy.get('input[name="password"]').type('password123');
        cy.get('button').contains('Login').click();

        cy.url().should('include', '/dashboard');
    });
});

describe('PCAP Upload Flow', () => {
    beforeEach(() => {
        // Login first
        cy.visit('/');
        cy.get('input[name="username"]').type('testuser');
        cy.get('input[name="password"]').type('password123');
        cy.get('button').contains('Login').click();
        cy.url().should('include', '/dashboard');
    });

    it('should upload a PCAP file', () => {
        // Create a fixture file
        const fileName = 'sample.pcap';

        cy.get('input[type="file"]').attachFile(fileName);
        cy.get('button').contains('Upload').click();

        // Should show analysis results
        cy.contains('Total Packets').should('be.visible');
    });

    it('should display packet viewer', () => {
        cy.contains('Packet Viewer').should('be.visible');
        cy.get('[data-testid="packet-table"]').should('exist');
    });
});

describe('Theme Switching', () => {
    it('should switch between themes', () => {
        cy.visit('/dashboard');

        // Open theme switcher
        cy.get('[data-testid="theme-switcher"]').click();

        // Select Neon theme
        cy.contains('Neon Nights').click();

        // Verify theme applied
        cy.get('body').should('have.class', 'theme-neon');
    });
});

describe('Voice Command', () => {
    it('should render voice command button', () => {
        cy.visit('/dashboard');
        cy.get('[data-testid="voice-command"]').should('be.visible');
    });
});

describe('3D Network Topology', () => {
    it('should render 3D topology after upload', () => {
        cy.visit('/dashboard');

        // Upload file first
        const fileName = 'sample.pcap';
        cy.get('input[type="file"]').attachFile(fileName);
        cy.get('button').contains('Upload').click();

        // Scroll to topology section
        cy.contains('3D Network Topology').scrollIntoView();
        cy.get('[data-testid="network-topology"]').should('be.visible');
    });
});
