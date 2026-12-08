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

  const allLabel = `All Works (${total})`;
  const availableLabel = `Available for Acquisition (${availableTotal})`;
  const soldLabel = `Private Collection (${soldTotal})`;

  expect(screen.getByRole('button', { name: allLabel, pressed: true })).toBeInTheDocument();
  expect(screen.getByRole('button', { name: availableLabel, pressed: false })).toBeInTheDocument();
  expect(screen.getByRole('button', { name: soldLabel, pressed: false })).toBeInTheDocument();

  fireEvent.click(screen.getByRole('button', { name: availableLabel }));

  expect(screen.getByRole('button', { name: allLabel, pressed: false })).toBeInTheDocument();
  expect(screen.getByRole('button', { name: availableLabel, pressed: true })).toBeInTheDocument();
  expect(screen.getByRole('button', { name: soldLabel, pressed: false })).toBeInTheDocument();

  fireEvent.click(screen.getByRole('button', { name: soldLabel }));

  expect(screen.getByRole('button', { name: allLabel, pressed: false })).toBeInTheDocument();
  expect(screen.getByRole('button', { name: availableLabel, pressed: false })).toBeInTheDocument();
  expect(screen.getByRole('button', { name: soldLabel, pressed: true })).toBeInTheDocument();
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

test('lightbox closes on Escape and navigates on ArrowLeft/ArrowRight with wraparound', () => {
  renderApp();

  fireEvent.click(screen.getByRole('button', { name: 'View Fernando Pessoa in full screen' }));
  expect(screen.getByRole('dialog')).toBeInTheDocument();
  expect(screen.getByText(`1 / ${total}`)).toBeInTheDocument();

  fireEvent.keyDown(window, { key: 'ArrowRight' });
  expect(screen.getByText(`2 / ${total}`)).toBeInTheDocument();

  fireEvent.keyDown(window, { key: 'ArrowLeft' });
  expect(screen.getByText(`1 / ${total}`)).toBeInTheDocument();

  fireEvent.keyDown(window, { key: 'ArrowLeft' });
  expect(screen.getByText(`${total} / ${total}`)).toBeInTheDocument();

  // Browser navigation shortcuts with modifier keys must not hijack artwork navigation.
  // Each one is asserted on its own so two ignored-key failures can't cancel each other out.
  [
    { key: 'ArrowLeft', altKey: true },
    { key: 'ArrowRight', altKey: true },
    { key: 'ArrowLeft', ctrlKey: true },
    { key: 'ArrowRight', ctrlKey: true },
    { key: 'ArrowLeft', metaKey: true },
    { key: 'ArrowRight', metaKey: true },
  ].forEach(modifiedKey => {
    fireEvent.keyDown(window, modifiedKey);
    expect(screen.getByText(`${total} / ${total}`)).toBeInTheDocument();
  });

  fireEvent.keyDown(window, { key: 'ArrowRight' });
  expect(screen.getByText(`1 / ${total}`)).toBeInTheDocument();

  fireEvent.keyDown(window, { key: 'Escape' });
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
});

test('Escape pressed inside the dialog closes the lightbox and returns focus to the thumbnail', () => {
  // In a browser focus is inside the dialog, and react-modal handles Escape there before it reaches window.
  renderApp();

  const thumb = screen.getByRole('button', { name: 'View Fernando Pessoa in full screen' });
  fireEvent.click(thumb);
  const dialog = screen.getByRole('dialog');

  fireEvent.keyDown(dialog, { key: 'Escape', keyCode: 27 });
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  expect(thumb).toHaveFocus();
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

test('app root is aria-hidden while the lightbox is open and restored on close', () => {
  const { container } = renderApp();
  expect(container).not.toHaveAttribute('aria-hidden');

  fireEvent.click(screen.getByRole('button', { name: firstThumbName }));
  expect(container).toHaveAttribute('aria-hidden', 'true');
  expect(screen.getByRole('dialog')).not.toHaveAttribute('aria-hidden');

  fireEvent.click(screen.getByRole('button', { name: /Close full artwork view/i }));
  expect(container).not.toHaveAttribute('aria-hidden');
});

test('app hides main landmark from assistive tech even when rendered without #root', () => {
  const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
  try {
    render(<App />);
    const main = screen.getByRole('main');
    expect(main).not.toHaveAttribute('aria-hidden');

    fireEvent.click(screen.getByRole('button', { name: firstThumbName }));
    expect(main).toHaveAttribute('aria-hidden', 'true');

    fireEvent.keyDown(window, { key: 'Escape' });
    expect(main).not.toHaveAttribute('aria-hidden');
    expect(consoleErrorSpy).not.toHaveBeenCalled();
  } finally {
    consoleErrorSpy.mockRestore();
  }
});

test('body scroll is locked while the lightbox is open and restored across close methods', () => {
  renderApp();
  const thumb = screen.getByRole('button', { name: firstThumbName });

  // Close via Escape
  fireEvent.click(thumb);
  expect(document.body).toHaveClass('ReactModal__Body--open');
  fireEvent.keyDown(window, { key: 'Escape' });
  expect(document.body).not.toHaveClass('ReactModal__Body--open');

  // Close via close button
  fireEvent.click(thumb);
  expect(document.body).toHaveClass('ReactModal__Body--open');
  fireEvent.click(screen.getByRole('button', { name: /Close full artwork view/i }));
  expect(document.body).not.toHaveClass('ReactModal__Body--open');

  // Close via overlay click
  fireEvent.click(thumb);
  expect(document.body).toHaveClass('ReactModal__Body--open');
  fireEvent.click(document.querySelector('.lightbox-overlay'));
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  expect(document.body).not.toHaveClass('ReactModal__Body--open');
});

test('clicking the lightbox image or wrapper does not advance to the next artwork', () => {
  renderApp();
  fireEvent.click(screen.getByRole('button', { name: firstThumbName }));

  const dialog = screen.getByRole('dialog');
  const img = within(dialog).getByRole('img');
  fireEvent.click(img);
  fireEvent.click(img.parentElement);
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

  test('a vertical, diagonal, or 45-degree swipe never changes artwork', () => {
    const img = openLightbox();

    swipe(img, { x: 200, y: 100 }, { x: 180, y: 300 });
    expect(screen.getByText(`1 / ${total}`)).toBeInTheDocument();

    swipe(img, { x: 200, y: 300 }, { x: 80, y: 100 });
    expect(screen.getByText(`1 / ${total}`)).toBeInTheDocument();

    swipe(img, { x: 200, y: 100 }, { x: 100, y: 200 });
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

  test('multi-touch gestures and cancelled touches do not navigate', () => {
    const img = openLightbox();

    fireEvent.touchStart(img, {
      targetTouches: [
        { clientX: 200, clientY: 100 },
        { clientX: 250, clientY: 100 },
      ],
    });
    fireEvent.touchMove(img, { targetTouches: [{ clientX: 50, clientY: 100 }] });
    fireEvent.touchEnd(img);
    expect(screen.getByText(`1 / ${total}`)).toBeInTheDocument();

    fireEvent.touchStart(img, { targetTouches: [{ clientX: 200, clientY: 100 }] });
    fireEvent.touchMove(img, { targetTouches: [{ clientX: 50, clientY: 100 }] });
    fireEvent.touchCancel(img);
    fireEvent.touchEnd(img);
    expect(screen.getByText(`1 / ${total}`)).toBeInTheDocument();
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

  // Navigate via button and close via close button
  fireEvent.click(screen.getByRole('button', { name: firstThumbName }));
  fireEvent.click(screen.getByRole('button', { name: /Next artwork/i }));
  fireEvent.click(screen.getByRole('button', { name: /Close full artwork view/i }));
  expect(screen.getByRole('button', { name: `View ${artworks[1].title} in full screen` })).toHaveFocus();

  // Navigate via prev button and close via overlay
  fireEvent.click(screen.getByRole('button', { name: firstThumbName }));
  fireEvent.click(screen.getByRole('button', { name: /Previous artwork/i }));
  fireEvent.click(document.querySelector('.lightbox-overlay'));
  expect(screen.getByRole('button', { name: `View ${artworks[total - 1].title} in full screen` })).toHaveFocus();
});

test('closing the lightbox without navigating returns focus to the opened thumbnail', () => {
  renderApp();
  const thumb = screen.getByRole('button', { name: firstThumbName });
  fireEvent.click(thumb);

  fireEvent.click(screen.getByRole('button', { name: /Close full artwork view/i }));
  expect(thumb).toHaveFocus();
});

test('focus is trapped inside the lightbox modal while open', () => {
  const originalOffsetWidth = Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'offsetWidth');
  const originalOffsetHeight = Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'offsetHeight');
  // jsdom reports 0x0 for all elements; react-modal's tabbable check needs non-zero dimensions
  Object.defineProperty(HTMLElement.prototype, 'offsetWidth', { configurable: true, value: 100 });
  Object.defineProperty(HTMLElement.prototype, 'offsetHeight', { configurable: true, value: 40 });

  try {
    renderApp();
    fireEvent.click(screen.getByRole('button', { name: firstThumbName }));

    const dialog = screen.getByRole('dialog');
    const closeBtn = within(dialog).getByRole('button', { name: /Close full artwork view/i });
    const inquireLink = within(dialog).getByRole('link', { name: /Inquire to Acquire This Piece/i });

    // Tab from the last control inside the dialog wraps to the first control
    inquireLink.focus();
    expect(inquireLink).toHaveFocus();
    fireEvent.keyDown(inquireLink, { key: 'Tab', code: 'Tab', keyCode: 9 });
    expect(closeBtn).toHaveFocus();
    expect(dialog).toContainElement(document.activeElement);

    // Shift+Tab from the first control wraps to the last control
    fireEvent.keyDown(closeBtn, { key: 'Tab', code: 'Tab', keyCode: 9, shiftKey: true });
    expect(inquireLink).toHaveFocus();
    expect(dialog).toContainElement(document.activeElement);
  } finally {
    if (originalOffsetWidth) {
      Object.defineProperty(HTMLElement.prototype, 'offsetWidth', originalOffsetWidth);
    } else {
      delete HTMLElement.prototype.offsetWidth;
    }
    if (originalOffsetHeight) {
      Object.defineProperty(HTMLElement.prototype, 'offsetHeight', originalOffsetHeight);
    } else {
      delete HTMLElement.prototype.offsetHeight;
    }
  }
});

test('all gallery and lightbox controls have accessible names', () => {
  renderApp();

  screen.getAllByRole('button').forEach(btn => expect(btn).toHaveAccessibleName());
  screen.getAllByRole('link').forEach(link => expect(link).toHaveAccessibleName());

  fireEvent.click(screen.getByRole('button', { name: firstThumbName }));
  const dialog = screen.getByRole('dialog');
  expect(dialog).toHaveAccessibleName('Artwork Lightbox');

  within(dialog).getAllByRole('button').forEach(btn => expect(btn).toHaveAccessibleName());
  within(dialog).getAllByRole('link').forEach(link => expect(link).toHaveAccessibleName());

  // Also verify sold artwork commission link has an accessible name
  const soldIndex = artworks.findIndex(a => a.sold);
  for (let i = 0; i < soldIndex; i += 1) {
    fireEvent.click(within(dialog).getByRole('button', { name: /Next artwork/i }));
  }
  expect(within(dialog).getByRole('link', { name: /Inquire About a Custom Commission/i })).toHaveAccessibleName();
});

test('CSS includes lightbox scrollability, body scroll lock, and visible focus styles for controls', () => {
  const css = fs.readFileSync(path.join(__dirname, 'App.css'), 'utf8');

  expect(css).toMatch(/\.ReactModal__Body--open\s*\{[^}]*overflow:\s*hidden/);
  expect(css).toMatch(/\.lightbox-modal\s*\{[^}]*max-height:\s*100%[^}]*overflow-y:\s*auto/s);
  expect(css).toMatch(/@media\s*\(max-height:\s*500px\)\s*\{[^}]*\.lightbox-stage/s);

  [
    '.filter-btn:focus-visible',
    '.gallery-thumb-btn:focus-visible',
    '.card-inquire-link:focus-visible',
    '.lightbox-close-btn:focus-visible',
    '.lightbox-nav-btn:focus-visible',
    '.btn.btn-inquire:focus-visible',
    '.btn.btn-commission:focus-visible',
  ].forEach(selector => {
    expect(css).toContain(selector);
  });
});
