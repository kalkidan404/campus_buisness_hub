import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import App from '../App';
import { BookingRow } from '../components/BookingRow';
import { BusinessCard, ExploreBusinessCard } from '../components/Cards';
import { Price } from '../components/Primitives';

describe('Campus Business Hub UI', () => {
  beforeEach(() => {
    window.scrollTo = vi.fn();
    global.fetch = vi.fn((url) => {
      if (String(url).includes('/auth/me')) {
        return Promise.resolve({
          ok: false,
          status: 401,
          json: () => Promise.resolve({ error: { code: 'UNAUTHENTICATED' } }),
        });
      }
      if (String(url).includes('/categories')) {
        return Promise.resolve({
          ok: true,
          status: 200,
          json: () => Promise.resolve([{ id: 1, name: 'Food and beverages', sort_order: 1, is_active: true }]),
        });
      }
      return Promise.resolve({
        ok: true,
        status: 200,
        json: () => Promise.resolve({ items: [], page: 1, per_page: 12, total: 0 }),
      });
    });
  });

  it('renders landing hero and toggles light/dark theme', async () => {
    render(<App />);
    expect(await screen.findByRole('heading', { name: /Top Rated Businesses/i })).toBeInTheDocument();

    const toggle = screen.getByRole('button', { name: /Switch to dark mode/i });
    fireEvent.click(toggle);
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
    expect(document.documentElement.getAttribute('data-bs-theme')).toBe('dark');
  });

  it('formats ETB prices and null fallback correctly', () => {
    const { rerender } = render(<Price price={1250} priceNote="per hour" />);
    expect(screen.getByText('ETB 1,250')).toBeInTheDocument();
    expect(screen.getByText('per hour')).toBeInTheDocument();

    rerender(<Price price={null} />);
    expect(screen.getByText('Contact for price')).toBeInTheDocument();
  });

  it('renders BusinessCard with rating and location', () => {
    render(
      <MemoryRouter>
        <BusinessCard
          business={{
            id: 3,
            name: 'Kebe Coffee',
            category: { id: 1, name: 'Food and beverages' },
            short_description: 'Fresh coffee near Gate 2',
            location_description: 'Near Gate 2',
            rating_avg: 4.6,
            rating_count: 12,
          }}
        />
      </MemoryRouter>
    );
    expect(screen.getByText('Kebe Coffee')).toBeInTheDocument();
    expect(screen.getByText('4.6')).toBeInTheDocument();
    expect(screen.getByText('Near Gate 2')).toBeInTheDocument();
  });

  it('invokes owner accept and decline callbacks on BookingRow', () => {
    const onAccept = vi.fn();
    const onDecline = vi.fn();
    render(
      <MemoryRouter>
        <BookingRow
          variant="owner"
          onAccept={onAccept}
          onDecline={onDecline}
          booking={{
            id: 15,
            listing: { id: 21, name: 'Haircut' },
            preferred_date: '2026-12-20',
            status: 'pending',
            student: { full_name: 'Selam Tadesse', phone: null },
          }}
        />
      </MemoryRouter>
    );
    expect(screen.getByText('No phone provided')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Decline' }));
    expect(onDecline).toHaveBeenCalledTimes(1);
    fireEvent.click(screen.getByRole('button', { name: 'Accept' }));
    expect(onAccept).toHaveBeenCalledTimes(1);
  });

  it('renders ExploreBusinessCard with listings_preview offerings', () => {
    render(
      <MemoryRouter>
        <ExploreBusinessCard
          business={{
            id: 7,
            name: 'The Quad Grill',
            category: { id: 1, name: 'Food and beverages' },
            short_description: 'Hand-smashed burgers on campus.',
            location_description: 'Student Union, Ground Floor',
            opening_hours: 'Mon-Sat, 11 AM - 8 PM',
            rating_avg: 4.9,
            rating_count: 128,
            listings_preview: [
              { id: 101, name: 'Classic Smash Burger', price: 350, accepts_bookings: false, listing_type: 'product' },
              { id: 102, name: 'Catering Box', price: 1500, accepts_bookings: true, listing_type: 'service' },
            ],
          }}
        />
      </MemoryRouter>
    );
    expect(screen.getByText('The Quad Grill')).toBeInTheDocument();
    expect(screen.getByText('Classic Smash Burger')).toBeInTheDocument();
    expect(screen.getByText('ETB 350')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Order' })).toHaveAttribute('href', '/listings/101');
    expect(screen.getByRole('link', { name: 'Book' })).toHaveAttribute('href', '/listings/102');
  });
});
