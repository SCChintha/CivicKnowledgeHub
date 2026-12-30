import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import PreamblePage from '../pages/PreamblePage';
import ArticlesPage from '../pages/ArticlesPage';
import FlashcardsPage from '../pages/FlashcardsPage';
import QuizzesPage from '../pages/QuizzesPage';

describe('Interactive Constitutional Learning Modules', () => {
  it('PreamblePage switches explanation when tapping a keyword', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <PreamblePage />
      </MemoryRouter>
    );

    const secularTab = screen.getByRole('tab', { name: 'Secular' });
    await user.click(secularTab);
    expect(screen.getByText(/no official religion/i)).toBeInTheDocument();
  });

  it('ArticlesPage finds Article 22 when searching real-life situation "police arrested me"', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <ArticlesPage />
      </MemoryRouter>
    );

    const searchInput = screen.getByRole('searchbox');
    await user.type(searchInput, 'police arrested me');

    await waitFor(() => {
      expect(screen.getByText('Article 22')).toBeInTheDocument();
    });
    expect(screen.getByText(/Protection Against Arrest and Detention/i)).toBeInTheDocument();
  });

  it('FlashcardsPage flips card and toggles "I know this"', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <FlashcardsPage />
      </MemoryRouter>
    );

    const flipCard = screen.getByRole('button', { name: /Question side:/i });
    await user.click(flipCard);
    expect(flipCard).toHaveAttribute('aria-pressed', 'true');

    const knowBtn = screen.getByRole('button', { name: /I know this/i });
    await user.click(knowBtn);
    expect(screen.getByRole('button', { name: /Known ✓/i })).toBeInTheDocument();
  });

  it('QuizzesPage lets a guest answer a scenario question and view explanation', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <QuizzesPage />
      </MemoryRouter>
    );

    const correctOption = screen.getByRole('button', {
      name: /Article 22 — Protection against arrest and detention/i,
    });
    await user.click(correctOption);
    expect(screen.getByText(/Constitutional Explanation/i)).toBeInTheDocument();
  });
});
