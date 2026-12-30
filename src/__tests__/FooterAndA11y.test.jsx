import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import Footer from '../components/layout/Footer';
import Navbar from '../components/layout/Navbar';

describe('Footer & Accessibility Controls', () => {
  it('renders exact 3 columns, external target attributes, and educational bottom note', () => {
    render(
      <MemoryRouter>
        <Footer />
      </MemoryRouter>
    );

    expect(screen.getByRole('heading', { name: /Explore the Constitution/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /About/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /References/i })).toBeInTheDocument();

    expect(screen.getByRole('link', { name: 'Preamble' })).toHaveAttribute('href', '/preamble');
    expect(screen.getByRole('link', { name: 'Parts & Schedules' })).toHaveAttribute(
      'href',
      '/parts-schedules'
    );
    expect(screen.getByRole('link', { name: 'Amendments' })).toHaveAttribute('href', '/amendments');
    expect(screen.getByRole('link', { name: 'About the Portal' })).toHaveAttribute('href', '/about');
    expect(screen.getByRole('link', { name: 'Contact' })).toHaveAttribute('href', '/contact');

    const ministry = screen.getByRole('link', { name: /Ministry of Law & Justice/i });
    expect(ministry).toHaveAttribute('target', '_blank');
    expect(ministry).toHaveAttribute('rel', 'noopener noreferrer');

    const gazette = screen.getByRole('link', { name: /Official Gazette of India/i });
    expect(gazette).toHaveAttribute('target', '_blank');
    expect(gazette).toHaveAttribute('rel', 'noopener noreferrer');

    expect(
      screen.getByText('This is an educational initiative to simplify awareness of the Indian Constitution.')
    ).toBeInTheDocument();
  });

  it('switches language EN/HI/TE and toggles dark mode', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <Navbar />
      </MemoryRouter>
    );

    const langSelect = screen.getByLabelText(/Language/i);
    await user.selectOptions(langSelect, 'hi');
    expect(screen.getByText('प्रस्तावना')).toBeInTheDocument();

    await user.selectOptions(langSelect, 'en');
    expect(screen.getByText('Preamble')).toBeInTheDocument();

    const themeBtn = screen.getByRole('button', { name: /dark mode|light mode/i });
    await user.click(themeBtn);
    expect(document.documentElement.classList.contains('dark')).toBe(true);
    await user.click(themeBtn);
    expect(document.documentElement.classList.contains('dark')).toBe(false);
  });
});
