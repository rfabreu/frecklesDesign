import React, { useState, useEffect, useCallback, useRef } from 'react';
import Modal from 'react-modal';
import { MDBCol, MDBRow } from 'mdb-react-ui-kit';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
    faChevronLeft,
    faChevronRight,
    faXmark,
    faEnvelope
} from '@fortawesome/free-solid-svg-icons';
import artworks from '../data/artworks.json';

export default function Gallery() {
    const [filter, setFilter] = useState('all');
    const [selectedIndex, setSelectedIndex] = useState(null);
    const galleryRef = useRef(null);
    const touchRef = useRef({ start: null, end: null });
    const thumbRefs = useRef({});
    const lastViewedIdRef = useRef(null);

    const availableCount = artworks.filter(a => !a.sold).length;
    const soldCount = artworks.filter(a => a.sold).length;

    const visibleArtworks = artworks.filter(art => {
        if (filter === 'available') return !art.sold;
        if (filter === 'sold') return art.sold;
        return true;
    });

    const handleImageClick = (artworkId) => {
        const index = visibleArtworks.findIndex(a => a.id === artworkId);
        if (index !== -1) {
            setSelectedIndex(index);
        }
    };

    const handleModalClose = () => {
        setSelectedIndex(null);
    };

    const handleNext = useCallback(() => {
        if (visibleArtworks.length === 0) return;
        setSelectedIndex(prev => (prev === null ? 0 : (prev + 1) % visibleArtworks.length));
    }, [visibleArtworks.length]);

    const handlePrev = useCallback(() => {
        if (visibleArtworks.length === 0) return;
        setSelectedIndex(prev => (prev === null ? 0 : (prev - 1 + visibleArtworks.length) % visibleArtworks.length));
    }, [visibleArtworks.length]);

    // Remember which artwork was on screen so focus can return to its thumbnail on close
    const viewedId = selectedIndex !== null ? visibleArtworks[selectedIndex]?.id : null;
    useEffect(() => {
        if (viewedId !== null && viewedId !== undefined) {
            lastViewedIdRef.current = viewedId;
        }
    }, [viewedId]);

    const handleAfterClose = () => {
        const thumb = thumbRefs.current[lastViewedIdRef.current];
        if (thumb) thumb.focus();
    };

    // Keyboard navigation (Arrow keys and ESC)
    useEffect(() => {
        if (selectedIndex === null) return;
        const handleKeyDown = (e) => {
            if (e.altKey || e.ctrlKey || e.metaKey) return;
            if (e.key === 'Escape') {
                handleModalClose();
            } else if (e.key === 'ArrowRight') {
                handleNext();
            } else if (e.key === 'ArrowLeft') {
                handlePrev();
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [selectedIndex, handleNext, handlePrev]);

    // Mobile touch swipe handlers: only a mostly-horizontal gesture changes artwork
    const minSwipeDistance = 45;
    const onTouchStart = (e) => {
        if (e.targetTouches.length !== 1) {
            touchRef.current = { start: null, end: null };
            return;
        }
        const { clientX, clientY } = e.targetTouches[0];
        touchRef.current = { start: { x: clientX, y: clientY }, end: null };
    };
    const onTouchMove = (e) => {
        if (e.targetTouches.length !== 1) {
            touchRef.current = { start: null, end: null };
            return;
        }
        if (touchRef.current.start === null) return;
        const { clientX, clientY } = e.targetTouches[0];
        touchRef.current.end = { x: clientX, y: clientY };
    };
    const onTouchCancel = () => {
        touchRef.current = { start: null, end: null };
    };
    const onTouchEnd = () => {
        const { start, end } = touchRef.current;
        touchRef.current = { start: null, end: null };
        if (start === null || end === null) return;
        const dx = start.x - end.x;
        const dy = start.y - end.y;
        if (Math.abs(dx) <= Math.abs(dy) || Math.abs(dx) <= minSwipeDistance) return;
        if (dx > 0) {
            handleNext();
        } else {
            handlePrev();
        }
    };

    const createInquiryUrl = (art) => {
        const subject = encodeURIComponent(`Inquiry: ${art.title} (Freckles Design)`);
        const body = encodeURIComponent(
            `Hello Carla,\n\nI am interested in acquiring your original acrylic painting "${art.title}" (${art.dimensions}, ${art.medium}).\n\nPlease let me know about pricing, framing, and delivery options.\n\nThank you!`
        );
        return `mailto:carla@frecklesdesign.ca?subject=${subject}&body=${body}`;
    };

    // Partition visible artworks into pairs for responsive 3-column layout
    const columns = [];
    for (let i = 0; i < visibleArtworks.length; i += 2) {
        columns.push(visibleArtworks.slice(i, i + 2));
    }

    const getAppElement = () => {
        if (typeof document === 'undefined') return undefined;
        const root = document.getElementById('root');
        if (root) return root;
        const host = galleryRef.current?.closest('main') || galleryRef.current?.parentElement;
        return host && host !== document.body ? host : undefined;
    };

    const currentArt = selectedIndex !== null ? visibleArtworks[selectedIndex] : null;

    return (
        <section ref={galleryRef} className='img-gallery' aria-label='Artwork Gallery'>
            {/* Gallery Status Filter Bar */}
            <div className='gallery-filter-bar' role='group' aria-label='Filter artworks by acquisition status'>
                <button
                    type='button'
                    aria-pressed={filter === 'all'}
                    className={`filter-btn ${filter === 'all' ? 'active' : ''}`}
                    onClick={() => { setFilter('all'); setSelectedIndex(null); }}
                >
                    All Works ({artworks.length})
                </button>
                <button
                    type='button'
                    aria-pressed={filter === 'available'}
                    className={`filter-btn ${filter === 'available' ? 'active' : ''}`}
                    onClick={() => { setFilter('available'); setSelectedIndex(null); }}
                >
                    Available for Acquisition ({availableCount})
                </button>
                <button
                    type='button'
                    aria-pressed={filter === 'sold'}
                    className={`filter-btn ${filter === 'sold' ? 'active' : ''}`}
                    onClick={() => { setFilter('sold'); setSelectedIndex(null); }}
                >
                    Private Collection ({soldCount})
                </button>
            </div>

            {/* Artwork Grid */}
            <MDBRow>
                {columns.map((colArtworks, colIndex) => (
                    <MDBCol
                        key={colIndex}
                        lg={4}
                        md={colIndex % 3 === 0 ? 12 : undefined}
                        className='mb-4 mb-lg-0'
                    >
                        {colArtworks.map((art, itemIndex) => (
                            <article key={art.id} className='gallery-item mb-5'>
                                <div className='img-wrapper'>
                                    <button
                                        type='button'
                                        ref={(el) => {
                                            if (el) {
                                                thumbRefs.current[art.id] = el;
                                            } else {
                                                delete thumbRefs.current[art.id];
                                            }
                                        }}
                                        className='gallery-thumb-btn'
                                        aria-label={`View ${art.title} in full screen`}
                                        aria-describedby={`thumb-alt-${art.id}`}
                                        onClick={() => handleImageClick(art.id)}
                                    >
                                        <img
                                            id={`thumb-alt-${art.id}`}
                                            src={art.imageUrl}
                                            className='w-100 shadow-1-strong rounded mb-3'
                                            alt={art.alt}
                                            loading={colIndex === 0 && itemIndex === 0 ? 'eager' : 'lazy'}
                                        />
                                    </button>
                                    <span className={`card-badge ${art.sold ? 'badge-sold' : 'badge-available'}`}>
                                        {art.sold ? 'Private Collection' : 'Available'}
                                    </span>
                                </div>
                                <div className='img-description'>
                                    <div className='d-flex justify-content-between align-items-baseline flex-wrap'>
                                        <h3>{art.title}</h3>
                                        {!art.sold && (
                                            <a
                                                href={createInquiryUrl(art)}
                                                className='card-inquire-link'
                                                title={`Inquire about ${art.title}`}
                                                aria-label={`Inquire about ${art.title}`}
                                            >
                                                <FontAwesomeIcon icon={faEnvelope} className='me-1' aria-hidden='true' /> Inquire
                                            </a>
                                        )}
                                    </div>
                                    <p>
                                        {art.medium} - {art.dimensions}{' '}
                                        {art.sold && <strong className='sold'>(SOLD)</strong>}
                                    </p>
                                </div>
                            </article>
                        ))}
                    </MDBCol>
                ))}
            </MDBRow>

            {/* Enhanced Interactive Lightbox */}
            <Modal
                isOpen={selectedIndex !== null}
                onRequestClose={handleModalClose}
                className='lightbox-modal'
                overlayClassName='lightbox-overlay'
                contentLabel='Artwork Lightbox'
                appElement={getAppElement()}
                shouldReturnFocusAfterClose={false}
                onAfterClose={handleAfterClose}
            >
                {currentArt && (
                    <div
                        className='lightbox-container'
                        onTouchStart={onTouchStart}
                        onTouchMove={onTouchMove}
                        onTouchEnd={onTouchEnd}
                        onTouchCancel={onTouchCancel}
                    >
                        {/* Top Header Controls */}
                        <div className='lightbox-top-bar'>
                            <span className='lightbox-counter' aria-live='polite'>
                                {selectedIndex + 1} / {visibleArtworks.length}
                            </span>
                            <button
                                type='button'
                                className='lightbox-close-btn'
                                onClick={handleModalClose}
                                aria-label='Close full artwork view'
                            >
                                <FontAwesomeIcon icon={faXmark} aria-hidden='true' />
                            </button>
                        </div>

                        {/* Image Viewer with Navigation Controls */}
                        <div className='lightbox-stage'>
                            <button
                                type='button'
                                className='lightbox-nav-btn prev-btn'
                                onClick={handlePrev}
                                aria-label='Previous artwork'
                            >
                                <FontAwesomeIcon icon={faChevronLeft} aria-hidden='true' />
                            </button>

                            <div className='lightbox-img-wrapper'>
                                <img
                                    src={currentArt.imageUrl}
                                    className='lightbox-img'
                                    alt={currentArt.alt}
                                />
                            </div>

                            <button
                                type='button'
                                className='lightbox-nav-btn next-btn'
                                onClick={handleNext}
                                aria-label='Next artwork'
                            >
                                <FontAwesomeIcon icon={faChevronRight} aria-hidden='true' />
                            </button>
                        </div>

                        {/* Bottom Metadata & Acquisition CTA */}
                        <div className='lightbox-caption'>
                            <div className='caption-header'>
                                <h2 className='lightbox-title'>{currentArt.title}</h2>
                                <span className={`lightbox-status-badge ${currentArt.sold ? 'badge-sold' : 'badge-available'}`}>
                                    {currentArt.sold ? 'Private Collection / Sold' : 'Available for Acquisition'}
                                </span>
                            </div>
                            <p className='lightbox-meta'>
                                {currentArt.medium} &bull; {currentArt.dimensions}
                            </p>
                            <div className='lightbox-actions'>
                                {!currentArt.sold ? (
                                    <a
                                        href={createInquiryUrl(currentArt)}
                                        className='btn btn-inquire'
                                    >
                                        <FontAwesomeIcon icon={faEnvelope} className='me-2' aria-hidden='true' />
                                        Inquire to Acquire This Piece
                                    </a>
                                ) : (
                                    <a
                                        href='mailto:carla@frecklesdesign.ca?subject=Commission%20Inquiry%20(Freckles%20Design)'
                                        className='btn btn-commission'
                                    >
                                        <FontAwesomeIcon icon={faEnvelope} className='me-2' aria-hidden='true' />
                                        Inquire About a Custom Commission
                                    </a>
                                )}
                            </div>
                        </div>
                    </div>
                )}
            </Modal>
        </section>
    );
}
