import { describe, it, expect, vi, beforeEach } from 'vitest';
import { screen, waitFor } from '@testing-library/react';
import { renderWithProviders } from '@/test/test-utils.jsx';
import Button from '@/components/ui/Button';
import Badge from '@/components/ui/Badge';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import Modal from '@/components/ui/Modal';

describe('UI Components', () => {
  describe('Button', () => {
    it('should render button with text', () => {
      renderWithProviders(<Button>Click me</Button>);
      expect(screen.getByText('Click me')).toBeInTheDocument();
    });

    it('should handle click events', async () => {
      const handleClick = vi.fn();
      const { user } = renderWithProviders(
        <Button onClick={handleClick}>Click me</Button>
      );

      await user.click(screen.getByText('Click me'));
      expect(handleClick).toHaveBeenCalled();
    });

    it('should show loading state', () => {
      renderWithProviders(<Button loading>Loading</Button>);
      expect(screen.getByText('Loading')).toBeInTheDocument();
    });

    it('should be disabled when loading', () => {
      renderWithProviders(<Button loading>Loading</Button>);
      expect(screen.getByRole('button')).toBeDisabled();
    });

    it('should apply variant styles', () => {
      renderWithProviders(<Button variant="outline">Outline</Button>);
      const button = screen.getByRole('button');
      expect(button).toHaveClass('border');
    });

    it('should apply size styles', () => {
      renderWithProviders(<Button size="sm">Small</Button>);
      const button = screen.getByRole('button');
      expect(button).toHaveClass('text-sm');
    });
  });

  describe('Badge', () => {
    it('should render badge with text', () => {
      renderWithProviders(<Badge>Status</Badge>);
      expect(screen.getByText('Status')).toBeInTheDocument();
    });

    it('should apply variant colors', () => {
      renderWithProviders(<Badge variant="green">Success</Badge>);
      const badge = screen.getByText('Success');
      expect(badge).toHaveClass('bg-green-100');
    });

    it('should apply blue variant by default', () => {
      renderWithProviders(<Badge>Default</Badge>);
      const badge = screen.getByText('Default');
      expect(badge).toHaveClass('bg-blue-100');
    });
  });

  describe('LoadingSpinner', () => {
    it('should render spinner', () => {
      renderWithProviders(<LoadingSpinner />);
      const spinner = screen.getByRole('status', { hidden: true });
      expect(spinner).toBeInTheDocument();
    });

    it('should apply size classes', () => {
      renderWithProviders(<LoadingSpinner size="lg" />);
      const spinner = screen.getByRole('status', { hidden: true });
      expect(spinner).toHaveClass('w-8', 'h-8');
    });

    it('should show with custom text', () => {
      renderWithProviders(<LoadingSpinner text="Loading data..." />);
      expect(screen.getByText('Loading data...')).toBeInTheDocument();
    });
  });

  describe('Modal', () => {
    it('should not render when closed', () => {
      renderWithProviders(
        <Modal isOpen={false} onClose={vi.fn()} title="Test Modal">
          Content
        </Modal>
      );
      expect(screen.queryByText('Test Modal')).not.toBeInTheDocument();
    });

    it('should render when open', () => {
      renderWithProviders(
        <Modal isOpen={true} onClose={vi.fn()} title="Test Modal">
          Content
        </Modal>
      );
      expect(screen.getByText('Test Modal')).toBeInTheDocument();
      expect(screen.getByText('Content')).toBeInTheDocument();
    });

    it('should show close button', () => {
      renderWithProviders(
        <Modal isOpen={true} onClose={vi.fn()} title="Test Modal">
          Content
        </Modal>
      );
      expect(screen.getByRole('button', { name: /close/i })).toBeInTheDocument();
    });

    it('should call onClose when close button clicked', async () => {
      const handleClose = vi.fn();
      const { user } = renderWithProviders(
        <Modal isOpen={true} onClose={handleClose} title="Test Modal">
          Content
        </Modal>
      );

      await user.click(screen.getByRole('button', { name: /close/i }));
      expect(handleClose).toHaveBeenCalled();
    });

    it('should apply size classes', () => {
      renderWithProviders(
        <Modal isOpen={true} onClose={vi.fn()} title="Test Modal" size="lg">
          Content
        </Modal>
      );
      const modal = screen.getByRole('dialog');
      expect(modal).toHaveClass('max-w-2xl');
    });
  });
});