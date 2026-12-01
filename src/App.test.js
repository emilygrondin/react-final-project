import { fireEvent, render, screen } from '@testing-library/react';
import axios from 'axios';
import App from './App';

jest.mock('axios');

beforeEach(() => {
  axios.get.mockReset();
});

test('shows a default list of movies on the root route', async () => {
  window.history.pushState({}, '', '/');
  axios.get.mockResolvedValueOnce({
    data: { Search: [
      { imdbID: 'tt001', Title: 'The Avengers', Year: '2012', Poster: 'poster.jpg' },
      { imdbID: 'tt002', Title: 'Avengers: Endgame', Year: '2019', Poster: 'poster.jpg' },
    ] },
  });
  render(<App />);

  expect(await screen.findByText('The Avengers')).toBeInTheDocument();
  expect(screen.getByText('Avengers: Endgame')).toBeInTheDocument();
  expect(axios.get).toHaveBeenCalledWith('https://www.omdbapi.com/', {
    params: { s: 'Avengers', apikey: 'ffcac64e' },
  });
});

test('searches for movies and opens the selected movie details', async () => {
  window.history.pushState({}, '', '/');
  axios.get
    .mockResolvedValueOnce({
      data: { Search: [{ imdbID: 'tt001', Title: 'The Avengers', Year: '2012', Poster: 'poster.jpg' }] },
    })
    .mockResolvedValueOnce({
      data: { Search: [{ imdbID: 'tt123', Title: 'Example Movie', Year: '2020', Poster: 'poster.jpg' }] },
    })
    .mockResolvedValueOnce({
      data: { Title: 'Example Movie', Plot: 'An example plot', Poster: 'poster.jpg' },
    });
  render(<App />);

  await screen.findByText('The Avengers');
  fireEvent.change(screen.getByLabelText('Search movies'), { target: { value: 'Example' } });
  fireEvent.submit(screen.getByRole('button', { name: 'Search' }).closest('form'));

  fireEvent.click(await screen.findByRole('link', { name: /Example Movie/ }));
  expect(await screen.findByText('An example plot')).toBeInTheDocument();
  expect(axios.get).toHaveBeenNthCalledWith(2, 'https://www.omdbapi.com/', {
    params: { s: 'Example', apikey: 'ffcac64e' },
  });
  expect(axios.get).toHaveBeenNthCalledWith(3, 'https://www.omdbapi.com/', {
    params: { i: 'tt123', apikey: 'ffcac64e' },
  });
});

test('shows an error when the default movie search fails', async () => {
  window.history.pushState({}, '', '/');
  axios.get.mockResolvedValueOnce({ data: { Response: 'False', Error: 'Movie not found!' } });
  render(<App />);

  expect(await screen.findByText('Movie not found!')).toBeInTheDocument();
});

test('sorts movies by newest, oldest, A-Z and Z-A without changing their default order', async () => {
  window.history.pushState({}, '', '/');
  axios.get.mockResolvedValueOnce({
    data: { Search: [
      { imdbID: 'tt1', Title: 'Zulu', Year: '2000', Poster: 'poster.jpg' },
      { imdbID: 'tt2', Title: 'alpha', Year: '2021', Poster: 'poster.jpg' },
      { imdbID: 'tt3', Title: 'Beta', Year: 'N/A', Poster: 'poster.jpg' },
    ] },
  });
  render(<App />);
  await screen.findByText('Zulu');
  const titles = () => screen.getAllByRole('heading', { level: 2 }).map((heading) => heading.textContent);

  fireEvent.change(screen.getByLabelText('Sort:'), { target: { value: 'a-z' } });
  expect(titles()).toEqual(['alpha', 'Beta', 'Zulu']);
  fireEvent.change(screen.getByLabelText('Sort:'), { target: { value: 'z-a' } });
  expect(titles()).toEqual(['Zulu', 'Beta', 'alpha']);
  fireEvent.change(screen.getByLabelText('Sort:'), { target: { value: 'newest' } });
  expect(titles()).toEqual(['alpha', 'Zulu', 'Beta']);
  fireEvent.change(screen.getByLabelText('Sort:'), { target: { value: 'oldest' } });
  expect(titles()).toEqual(['Zulu', 'alpha', 'Beta']);
  fireEvent.change(screen.getByLabelText('Sort:'), { target: { value: 'default' } });
  expect(titles()).toEqual(['Zulu', 'alpha', 'Beta']);
  expect(axios.get).toHaveBeenCalledTimes(1);
});

test('shows skeleton cards while movies load', async () => {
  window.history.pushState({}, '', '/');
  let resolveSearch;
  axios.get.mockReturnValueOnce(new Promise((resolve) => { resolveSearch = resolve; }));
  const { container } = render(<App />);

  expect(screen.getByRole('status', { name: 'Loading movies' })).toBeInTheDocument();
  expect(container.querySelectorAll('.movie-card--skeleton')).toHaveLength(10);

  resolveSearch({ data: { Search: [{ imdbID: 'tt1', Title: 'Loaded Movie', Year: '2020', Poster: 'poster.jpg' }] } });
  expect(await screen.findByText('Loaded Movie')).toBeInTheDocument();
  expect(container.querySelectorAll('.movie-card--skeleton')).toHaveLength(0);
});

test('shows a placeholder for missing or broken posters', async () => {
  window.history.pushState({}, '', '/');
  axios.get.mockResolvedValueOnce({
    data: { Search: [
      { imdbID: 'tt1', Title: 'Broken Poster', Year: '2000', Poster: 'https://example.com/missing.jpg' },
      { imdbID: 'tt2', Title: 'No Poster', Year: '2001', Poster: 'N/A' },
    ] },
  });
  const { container } = render(<App />);
  await screen.findByText('Broken Poster');

  fireEvent.error(container.querySelector('img.movie-card__img'));

  expect(container.querySelectorAll('img.movie-card__img')).toHaveLength(0);
  expect(screen.getAllByText('Image unavailable')).toHaveLength(2);
});
