import fs from 'fs';
import path from 'path';
import { render, screen, fireEvent, within, act } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from './App';
import artworks from './data/artworks.json';

const total = artworks.length;
const availableTotal = artworks.filter(a => !a.sold).length;
const soldTotal = artworks.filter(a => a.sold).length;

// react-modal hides the app element while the lightbox is open, so mirror index.html's #root
const renderApp = () => {
  const container = document.createElement('div');
  container.id = 'root';
  document.body.appendChild(container);
  return { ...render(<App />, { container }), container };
};

const normalizeDimensions = (text) => text.toLowerCase().replace(/\s+/g, '');

test('renders artist header title as h1', () => {
  renderApp();
  const heading = screen.getByRole('heading', { level: 1 });
  expect(heading).toBeInTheDocument();
  expect(heading).toHaveTextContent(/CARLA ANTUNES/i);
});

test('renders artwork gallery section and all artwork articles by default', () => {
  renderApp();
  const gallery = screen.getByRole('region', { name: /artwork gallery/i });
  expect(gallery).toBeInTheDocument();

  const articles = screen.getAllByRole('article');
  expect(articles.length).toBe(total);

  const pessoaTitle = screen.getByText(/Fernando Pessoa/i);
  expect(pessoaTitle).toBeInTheDocument();
});

test('filters artworks by acquisition status', () => {
  renderApp();

  expect(screen.getAllByRole('article').length).toBe(total);

  const availableBtn = screen.getByRole('button', { name: /Available for Acquisition/i });
  fireEvent.click(availableBtn);
  expect(screen.getAllByRole('article').length).toBe(availableTotal);

  const soldBtn = screen.getByRole('button', { name: /Private Collection/i });
  fireEvent.click(soldBtn);
  expect(screen.getAllByRole('article').length).toBe(soldTotal);

  const allBtn = screen.getByRole('button', { name: /All Works/i });
  fireEvent.click(allBtn);
  expect(screen.getAllByRole('article').length).toBe(total);
});

test('filter bar is a button group whose buttons expose aria-pressed', () => {
  renderApp();

  expect(screen.getByRole('group', { name: /Filter artworks/i })).toBeInTheDocument();
  expect(screen.queryByRole('tablist')).not.toBeInTheDocument();
  expect(screen.queryByRole('tab')).not.toBeInTheDocument();

  expect(screen.getByRole('button', { name: /All Works/i, pressed: true })).toBeInTheDocument();
  expect(screen.getByRole('button', { name: /Available for Acquisition/i, pressed: false })).toBeInTheDocument();
  expect(screen.getByRole('button', { name: /Private Collection/i, pressed: false })).toBeInTheDocument();

  fireEvent.click(screen.getByRole('button', { name: /Available for Acquisition/i }));

  expect(screen.getByRole('button', { name: /All Works/i, pressed: false })).toBeInTheDocument();
  expect(screen.getByRole('button', { name: /Available for Acquisition/i, pressed: true })).toBeInTheDocument();
  expect(screen.getByRole('button', { name: /Private Collection/i, pressed: false })).toBeInTheDocument();
});

test('opens enhanced lightbox with details and inquiry CTA on thumbnail click', () => {
  renderApp();

  // Open the first artwork (Fernando Pessoa) from its thumbnail button
  const firstThumb = screen.getByRole('button', { name: 'View Fernando Pessoa in full screen' });
  fireEvent.click(firstThumb);

  // Check that the lightbox modal is opened and shows counter, title, and inquiry link
  expect(screen.getByRole('dialog')).toBeInTheDocument();
  expect(screen.getByText(`1 / ${total}`)).toBeInTheDocument();
  expect(screen.getByRole('link', { name: /Inquire to Acquire This Piece/i })).toBeInTheDocument();

  // Navigate to next artwork using the Next button
  const nextBtn = screen.getByRole('button', { name: /Next artwork/i });
  fireEvent.click(nextBtn);
  expect(screen.getByText(`2 / ${total}`)).toBeInTheDocument();

  // Close lightbox
  const closeBtn = screen.getByRole('button', { name: /Close full artwork view/i });
  fireEvent.click(closeBtn);
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
});

test('gallery thumbnails are native buttons that wrap the image and expose its alt text as description', () => {
  renderApp();

  artworks.forEach(art => {
    const thumb = screen.getByRole('button', { name: `View ${art.title} in full screen` });
    expect(thumb.tagName).toBe('BUTTON');
    expect(thumb).toHaveAttribute('type', 'button');
    expect(thumb).toHaveAccessibleDescription(art.alt);
    expect(within(thumb).getByRole('img')).toHaveAttribute('alt', art.alt);
  });
});

test('lightbox closes on Escape and advances on ArrowRight', () => {
  renderApp();

  fireEvent.click(screen.getByRole('button', { name: 'View Fernando Pessoa in full screen' }));
  expect(screen.getByRole('dialog')).toBeInTheDocument();
  expect(screen.getByText(`1 / ${total}`)).toBeInTheDocument();

  fireEvent.keyDown(window, { key: 'ArrowRight' });
  expect(screen.getByText(`2 / ${total}`)).toBeInTheDocument();

  fireEvent.keyDown(window, { key: 'ArrowLeft' });
  expect(screen.getByText(`1 / ${total}`)).toBeInTheDocument();

  fireEvent.keyDown(window, { key: 'Escape' });
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
});

test('artwork alt text agrees with sold status and dimensions in artworks.json', () => {
  artworks.forEach(art => {
    const suffix = art.sold ? 'Private Collection / Sold.' : 'Available for sale.';
    const wrongSuffix = art.sold ? 'Available for sale.' : 'Private Collection / Sold.';
    expect(art.alt.endsWith(suffix)).toBe(true);
    expect(art.alt.endsWith(wrongSuffix)).toBe(false);

    expect(normalizeDimensions(art.alt)).toContain(normalizeDimensions(art.dimensions));
  });
});

test('JSON-LD in public/index.html agrees with artworks.json', () => {
  const html = fs.readFileSync(path.join(__dirname, '..', 'public', 'index.html'), 'utf8');
  const jsonLd = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
  const itemList = jsonLd['@graph'].find(node => node['@type'] === 'ItemList');
  const items = itemList.itemListElement.map(entry => entry.item);

  expect(itemList.numberOfItems).toBe(total);
  expect(items.length).toBe(total);

  artworks.forEach(art => {
    const item = items.find(i => i['@id'].endsWith(`#artwork-${art.id}`));
    expect(item).toBeDefined();

    const [width, height] = art.dimensions.match(/\d+/g);
    expect(item.width.name).toBe(`${width} inches`);
    expect(item.height.name).toBe(`${height} inches`);
    expect(item.offers.availability).toBe(
      art.sold ? 'https://schema.org/SoldOut' : 'https://schema.org/InStock'
    );
    expect(normalizeDimensions(item.description)).toContain(normalizeDimensions(art.dimensions));
    expect(item.description.endsWith(art.sold ? 'Private Collection / Sold.' : 'Available for sale.')).toBe(true);
  });
});

test('renders artist tagline and connect section with action links', () => {
  renderApp();

  // Tagline check
  expect(screen.getByText(/Portuguese Heritage/i)).toBeInTheDocument();

  // Connect section check
  const connectSection = screen.getByRole('region', { name: /Connect with Carla Antunes/i });
  expect(connectSection).toBeInTheDocument();

  expect(screen.getByRole('link', { name: /Email Carla Antunes/i })).toHaveAttribute(
    'href',
    expect.stringContaining('mailto:carla@frecklesdesign.ca')
  );
  expect(screen.getByRole('link', { name: /Follow @_freckles_design on Instagram/i })).toHaveAttribute(
    'href',
    'https://instagram.com/_freckles_design'
  );
  expect(screen.getByRole('link', { name: /View Carla Antunes on Linktree/i })).toHaveAttribute(
    'href',
    'https://linktr.ee/carla_antunes'
  );
});

test('footer social links have accessible names', () => {
  renderApp();

  expect(screen.getByRole('link', { name: 'Carla Antunes on Instagram' })).toHaveAttribute(
    'href',
    'https://www.instagram.com/carlacaetano.antunes/'
  );
  expect(screen.getByRole('link', { name: 'Carla Antunes on LinkedIn' })).toHaveAttribute(
    'href',
    'https://www.linkedin.com/in/carlacaetano/'
  );
  expect(screen.getByRole('link', { name: 'Carla Antunes on Behance' })).toHaveAttribute(
    'href',
    'https://www.behance.net/eutenhosardas'
  );
});

const firstThumbName = `View ${artworks[0].title} in full screen`;

test('Tab to a thumbnail and Enter opens the lightbox', () => {
  renderApp();
  const thumb = screen.getByRole('button', { name: firstThumbName });

  for (let i = 0; i < 50 && document.activeElement !== thumb; i += 1) {
    userEvent.tab();
  }
  expect(thumb).toHaveFocus();

  // user-event drives its own copy of @testing-library/dom, so wrap it in act for React state updates
  act(() => {
    userEvent.keyboard('{Enter}');
  });
  expect(screen.getByRole('dialog')).toBeInTheDocument();
  expect(screen.getByText(`1 / ${total}`)).toBeInTheDocument();
});

test('app root is aria-hidden while the lightbox is open', () => {
  const { container } = renderApp();
  expect(container).not.toHaveAttribute('aria-hidden');

  fireEvent.click(screen.getByRole('button', { name: firstThumbName }));
  expect(container).toHaveAttribute('aria-hidden', 'true');
  expect(screen.getByRole('dialog')).not.toHaveAttribute('aria-hidden');

  fireEvent.click(screen.getByRole('button', { name: /Close full artwork view/i }));
  expect(container).not.toHaveAttribute('aria-hidden');
});

test('body scroll is locked while the lightbox is open', () => {
  renderApp();
  fireEvent.click(screen.getByRole('button', { name: firstThumbName }));
  expect(document.body).toHaveClass('ReactModal__Body--open');

  fireEvent.keyDown(window, { key: 'Escape' });
  expect(document.body).not.toHaveClass('ReactModal__Body--open');
});

test('clicking the lightbox image does not advance to the next artwork', () => {
  renderApp();
  fireEvent.click(screen.getByRole('button', { name: firstThumbName }));

  const dialog = screen.getByRole('dialog');
  fireEvent.click(within(dialog).getByRole('img'));
  expect(screen.getByText(`1 / ${total}`)).toBeInTheDocument();
});

describe('lightbox swipe', () => {
  const swipe = (target, from, to) => {
    fireEvent.touchStart(target, { targetTouches: [{ clientX: from.x, clientY: from.y }] });
    fireEvent.touchMove(target, { targetTouches: [{ clientX: to.x, clientY: to.y }] });
    fireEvent.touchEnd(target);
  };

  const openLightbox = () => {
    renderApp();
    fireEvent.click(screen.getByRole('button', { name: firstThumbName }));
    return within(screen.getByRole('dialog')).getByRole('img');
  };

  test('a horizontal swipe navigates in the swipe direction', () => {
    const img = openLightbox();

    swipe(img, { x: 200, y: 100 }, { x: 100, y: 105 });
    expect(screen.getByText(`2 / ${total}`)).toBeInTheDocument();

    swipe(img, { x: 100, y: 100 }, { x: 200, y: 95 });
    expect(screen.getByText(`1 / ${total}`)).toBeInTheDocument();
  });

  test('a vertical or mostly vertical swipe never changes artwork', () => {
    const img = openLightbox();

    swipe(img, { x: 200, y: 100 }, { x: 180, y: 300 });
    expect(screen.getByText(`1 / ${total}`)).toBeInTheDocument();

    swipe(img, { x: 200, y: 300 }, { x: 80, y: 100 });
    expect(screen.getByText(`1 / ${total}`)).toBeInTheDocument();
  });

  test('a short horizontal movement does not navigate', () => {
    const img = openLightbox();

    swipe(img, { x: 200, y: 100 }, { x: 170, y: 100 });
    expect(screen.getByText(`1 / ${total}`)).toBeInTheDocument();
  });

  test('a swipe starting at x=0 is not ignored', () => {
    const img = openLightbox();

    swipe(img, { x: 0, y: 100 }, { x: 120, y: 100 });
    expect(screen.getByText(`${total} / ${total}`)).toBeInTheDocument();
  });
});

test('closing the lightbox returns focus to the thumbnail of the artwork being viewed', () => {
  renderApp();
  fireEvent.click(screen.getByRole('button', { name: firstThumbName }));

  fireEvent.keyDown(window, { key: 'ArrowRight' });
  expect(screen.getByText(`2 / ${total}`)).toBeInTheDocument();
  fireEvent.keyDown(window, { key: 'Escape' });

  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  expect(screen.getByRole('button', { name: `View ${artworks[1].title} in full screen` })).toHaveFocus();
});

test('closing the lightbox without navigating returns focus to the opened thumbnail', () => {
  renderApp();
  const thumb = screen.getByRole('button', { name: firstThumbName });
  fireEvent.click(thumb);

  fireEvent.click(screen.getByRole('button', { name: /Close full artwork view/i }));
  expect(thumb).toHaveFocus();
});
