'use client';

import { useEffect, useRef, useState } from 'react';
import { useCart } from './cart-provider';
import type { Product, StoreSettings } from '@/lib/types';
import {
  formatPrice,
  itemsAvailable,
  validVariant,
  matchingImage,
  cartItemKey,
  getDeliveryFee,
} from '@/lib/types';
import Image from 'next/image';
import Link from 'next/link';
import { AlertCircle, ArrowLeft, ArrowRight, ShoppingBag, Trash2, Truck } from 'lucide-react';

export function CartView({ products, settings }: { products: Product[]; settings: StoreSettings }) {
  const { items, count, change, deliveryCelebrationPending, takeDeliveryCelebration } = useCart();
  const lines = items.map((it) => ({ it, p: products.find((p) => p.id === it.id) }));
  const subtotal = lines.reduce((n, x) => n + (x.p?.pricePkr ?? 0) * x.it.quantity, 0);
  const eligible = itemsAvailable(items, products);
  const delivery = getDeliveryFee(count, settings.shippingFeePkr);
  const feeKnown = settings.codEnabled;
  const freeDelivery = feeKnown && count >= 2 && delivery === 0;

  const deliveryBanner = useRef<HTMLDivElement>(null);
  const [celebrating, setCelebrating] = useState(false);
  useEffect(() => {
    const banner = deliveryBanner.current;
    if (!banner || !eligible || !freeDelivery || !deliveryCelebrationPending) return;
    const play = () => {
      if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) setCelebrating(true);
      takeDeliveryCelebration();
    };
    if (!('IntersectionObserver' in window)) { play(); return; }
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting || entry.intersectionRatio < 0.5) return;
      observer.disconnect();
      play();
    }, { threshold: 0.5 });
    observer.observe(banner);
    return () => observer.disconnect();
  }, [eligible, freeDelivery, deliveryCelebrationPending, takeDeliveryCelebration]);

  useEffect(() => {
    if (!freeDelivery || !eligible) { setCelebrating(false); return; }
    if (!celebrating) return;
    const timer = window.setTimeout(() => setCelebrating(false), 3200);
    return () => window.clearTimeout(timer);
  }, [freeDelivery, eligible, celebrating]);

  return (
    <div className="container standard-page ar-cart-page">
      <div className="eyebrow">YOUR SELECTION</div>
      <h1 className="page-title">
        Shopping bag<span className="heading-dot">.</span>
      </h1>
      <p className="page-intro">Review your items and send an order request.</p>

      {!items.length ? (
        <div className="empty-panel ar-cart-empty">
          <span className="ar-cart-empty-icon" aria-hidden="true">
            <ShoppingBag size={30} />
          </span>
          <h2>Your bag is empty</h2>
          <p>Explore the collection and add something you love.</p>
          <Link className="btn btn-accent" href="/shop">
            Browse products
          </Link>
        </div>
      ) : (
        <div className="cart-layout">
          <div className="cart-lines">
            {lines.map(({ it, p }) => {
              const title = p?.title || 'Unavailable product';
              const image = p?.images[0] ? matchingImage(p, it.color) : null;
              const needsVariant = Boolean(p && !validVariant(p, it));
              const lineTotal = p && p.pricePkr !== null ? p.pricePkr * it.quantity : null;

              return (
                <div className={`cart-line${p ? '' : ' ar-cart-line-unavailable'}`} key={cartItemKey(it)}>
                  <div className="cart-img">
                    {image ? (
                      <Image
                        src={image.src}
                        alt={image.alt}
                        fill
                        sizes="(max-width: 380px) 78px, (max-width: 640px) 96px, 128px"
                        className="object-contain"
                      />
                    ) : (
                      <span className="ar-cart-image-empty" aria-hidden="true">
                        <ShoppingBag size={22} />
                      </span>
                    )}
                  </div>

                  <div className="cart-line-info">
                    <div className="eyebrow">{p?.category || 'Product'}</div>
                    <h3>{title}</h3>
                    {!p && <span className="ar-cart-unavailable">Unavailable</span>}
                    {(it.color || it.size) && (
                      <p className="ar-cart-option">
                        {it.color || 'Color not selected'} · {it.size || 'Size not selected'}
                      </p>
                    )}
                    {needsVariant && (
                      <p role="alert" className="ar-variant-error">
                        Select color and size again on the product page.
                      </p>
                    )}
                    <p className="ar-cart-unit-price">
                      {p && p.pricePkr !== null ? (
                        <>
                          {formatPrice(p.pricePkr)} <span>each</span>
                        </>
                      ) : (
                        'Price unavailable'
                      )}
                    </p>
                  </div>

                  <div className="ar-cart-line-foot">
                    <div className="qty-controls small" role="group" aria-label={`Quantity for ${title}`}>
                      <button
                        type="button"
                        onClick={() => change(it, it.quantity - 1)}
                        aria-label={it.quantity === 1 ? `Remove ${title} from bag` : `Decrease quantity for ${title}`}
                      >
                        −
                      </button>
                      <output aria-label="Quantity" aria-live="polite">{it.quantity}</output>
                      <button
                        type="button"
                        onClick={() => change(it, it.quantity + 1)}
                        aria-label={`Increase quantity for ${title}`}
                      >
                        +
                      </button>
                    </div>
                    <div className="ar-cart-line-total">
                      <span>Line total</span>
                      <strong>{lineTotal !== null ? formatPrice(lineTotal) : '—'}</strong>
                    </div>
                  </div>

                  <button
                    type="button"
                    className="remove-line"
                    aria-label={`Remove ${title} from bag`}
                    onClick={() => change(it, 0)}
                  >
                    <Trash2 size={17} />
                    <span>Remove</span>
                  </button>
                </div>
              );
            })}
          </div>

          <aside className="order-summary" aria-label="Order summary">
            <span className="eyebrow">ORDER OVERVIEW</span>
            <h2>Your summary</h2>
            <p className="ar-cart-summary-count">
              {count} {count === 1 ? 'item' : 'items'} in your bag
            </p>

            <div className="summary-row">
              <span>Products subtotal</span>
              <strong>{formatPrice(subtotal)}</strong>
            </div>
            <div className="summary-row">
              <span>Delivery</span>
              <strong className={feeKnown && delivery === 0 ? 'ar-cart-free' : undefined}>
                {feeKnown ? (delivery === 0 ? 'FREE' : formatPrice(delivery)) : 'Confirm with store'}
              </strong>
            </div>
            <div className="summary-total">
              <span>{feeKnown ? 'Estimated total' : 'Total after delivery confirmation'}</span>
              <strong>{feeKnown ? formatPrice(subtotal + delivery) : 'To be confirmed'}</strong>
            </div>

            {feeKnown && (
              <div ref={deliveryBanner} className={`ar-cart-delivery${freeDelivery ? ' is-unlocked' : ''}`}>
                <div className="ar-cart-delivery-head" role="status" aria-atomic="true">
                  {freeDelivery ? <span className="ar-cart-delivery-celebration-icon" aria-hidden="true">🎈</span> : <Truck size={16} aria-hidden="true" />}
                  <strong>{freeDelivery ? 'Congratulations! Free delivery unlocked.' : 'Add 1 more item to unlock free delivery.'}</strong>
                </div>
                <div className="ar-cart-delivery-track" role="progressbar" aria-label="Free delivery progress"
                  aria-valuemin={0} aria-valuemax={2} aria-valuenow={Math.min(count, 2)}>
                  <span className={count >= 1 ? 'is-on' : ''} />
                  <span className={freeDelivery ? 'is-on' : ''} />
                </div>
                {freeDelivery && <p className="ar-cart-delivery-note">Free delivery across Pakistan.</p>}
                {freeDelivery && eligible && celebrating && (
                  <div className="ar-cart-delivery-balloons" aria-hidden="true">
                    <span /><span /><span /><span /><span />
                  </div>
                )}
              </div>
            )}

            <p className="summary-notice">
              Send your order request now. Availability, delivery fee and Cash on Delivery terms will be confirmed
              before acceptance.
            </p>

            {eligible ? (
              <Link className="btn btn-accent w-full" href="/checkout">
                Continue to checkout <ArrowRight size={18} />
              </Link>
            ) : (
              <div className="checkout-locked" role="alert">
                <AlertCircle size={17} />
                <span>Some items are unavailable or exceed available stock. Please update your bag.</span>
              </div>
            )}

            <Link className="back-shopping" href="/shop">
              <ArrowLeft size={15} /> Continue shopping
            </Link>
          </aside>
        </div>
      )}
    </div>
  );
}
