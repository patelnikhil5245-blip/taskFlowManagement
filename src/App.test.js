import { render, screen } from '@testing-library/react';
import App from './App';

test('renders project management login screen', () => {
  render(<App />);
  expect(screen.getByText(/TaskFlow Project Management/i)).toBeInTheDocument();
  expect(screen.getByRole('button', { name: /sign in to workspace/i })).toBeInTheDocument();
});
