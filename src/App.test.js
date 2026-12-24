import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { vi } from 'vitest';
import App from './App';

beforeEach(() => {
  window.history.replaceState({}, '', '/');
  localStorage.clear();
});

vi.mock('./http', () => ({
  default: {
    get: vi.fn((url) => Promise.resolve({
      status: 200,
      data: url.includes('/scrape')
        ? [{
          listingId: 'test-listing',
          car: 'Test E46',
          link: 'https://example.com/listing',
          price: '$10,000',
          picture: 'https://example.com/e46.jpg',
          timeLeftText: '3 days',
          site: 'Bring a Trailer',
        }]
        : [],
    })),
  },
}));

test('renders the landing page navigation', async () => {
  render(<App />);

  expect(await screen.findByText(/Test E46/i)).toBeInTheDocument();
  expect(screen.getAllByAltText(/E46 Logo/i).length).toBeGreaterThan(0);
});

test('redirects an unauthenticated account visit to login', async () => {
  window.history.replaceState({}, '', '/account');
  render(<App />);

  expect(await screen.findByRole('heading', { name: 'Log into E46 Finder' })).toBeInTheDocument();
  expect(window.location.pathname).toBe('/login');
});

test('navigates from login to registration', async () => {
  const user = userEvent.setup();
  window.history.replaceState({}, '', '/login');
  render(<App />);

  await user.click(screen.getByRole('link', { name: 'Create one here' }));

  expect(screen.getByRole('heading', { name: 'Create an Account' })).toBeInTheDocument();
  expect(window.location.pathname).toBe('/register');
});

test('shows the remember-me tooltip and toggles the checkbox', async () => {
  const user = userEvent.setup();
  window.history.replaceState({}, '', '/login');
  const { container } = render(<App />);

  await user.hover(container.querySelector('#info-button'));
  expect(await screen.findByRole('tooltip')).toHaveTextContent('Check this box');

  const checkbox = screen.getByRole('checkbox', { name: 'Remember me?' });
  await user.click(checkbox);
  expect(checkbox).toBeChecked();
});
