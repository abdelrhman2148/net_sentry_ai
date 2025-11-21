"""
Frontend component tests for NetSentry AI
Run with: npm test
"""

import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import VoiceCommand from '../src/components/VoiceCommand';
import ThemeSwitcher from '../src/components/ThemeSwitcher';
import { ThemeProvider } from '../src/contexts/ThemeContext';

// Mock navigator.mediaDevices
const mockGetUserMedia = jest.fn();
Object.defineProperty(global.navigator, 'mediaDevices', {
    value: {
        getUserMedia: mockGetUserMedia,
    },
});

describe('VoiceCommand Component', () => {
    beforeEach(() => {
        mockGetUserMedia.mockClear();
    });

    it('renders voice command button', () => {
        render(<VoiceCommand />);
        const button = screen.getByRole('button');
        expect(button).toBeInTheDocument();
    });

    it('requests microphone access on click', async () => {
        const mockStream = {
            getTracks: () => [],
        };
        mockGetUserMedia.mockResolvedValue(mockStream);

        render(<VoiceCommand />);
        const button = screen.getByRole('button');

        fireEvent.click(button);

        await waitFor(() => {
            expect(mockGetUserMedia).toHaveBeenCalledWith({ audio: true });
        });
    });
});

describe('ThemeSwitcher Component', () => {
    it('renders theme switcher button', () => {
        render(
            <ThemeProvider>
                <ThemeSwitcher />
            </ThemeProvider>
        );

        const button = screen.getByRole('button');
        expect(button).toBeInTheDocument();
    });

    it('opens theme selector on click', () => {
        render(
            <ThemeProvider>
                <ThemeSwitcher />
            </ThemeProvider>
        );

        const button = screen.getByRole('button');
        fireEvent.click(button);

        expect(screen.getByText(/select theme/i)).toBeInTheDocument();
    });

    it('displays all theme options', () => {
        render(
            <ThemeProvider>
                <ThemeSwitcher />
            </ThemeProvider>
        );

        const button = screen.getByRole('button');
        fireEvent.click(button);

        expect(screen.getByText(/Dark Matter/i)).toBeInTheDocument();
        expect(screen.getByText(/Neon Nights/i)).toBeInTheDocument();
        expect(screen.getByText(/Solarized Dark/i)).toBeInTheDocument();
    });
});

describe('ThemeProvider', () => {
    it('provides theme context', () => {
        const TestComponent = () => {
            const { currentTheme } = require('../src/contexts/ThemeContext').useTheme();
            return <div>{currentTheme}</div>;
        };

        render(
            <ThemeProvider>
                <TestComponent />
            </ThemeProvider>
        );

        expect(screen.getByText(/dark|neon|solarized/i)).toBeInTheDocument();
    });
});
