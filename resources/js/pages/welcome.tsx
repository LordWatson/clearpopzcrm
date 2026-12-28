import { Head, Link, usePage } from '@inertiajs/react';
import {
    ArrowRight,
    Check,
    CirclePlay,
    Handshake,
    Menu,
    ShoppingBag,
    UserPlus,
    X,
} from 'lucide-react';
import type { CSSProperties, ReactNode } from 'react';
import { useEffect, useState } from 'react';
import AppLogoIcon from '@/components/app-logo-icon';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

const NAV_LINKS: [string, string][] = [
    ['#product', 'Product'],
    ['#how', 'How it works'],
    ['#features', 'Features'],
];

const WORDS = ['customer', 'order', 'deal', 'follow-up'];

const MODULES = [
    'Contacts',
    'Companies',
    'Deals',
    'Orders',
    'Tasks',
    'Activity',
    'Order API',
];

const SHELL = 'mx-auto max-w-[1280px] px-5 md:px-10 lg:px-20';
const SOFT_SHADOW = 'shadow-[0_12px_30px_-12px_rgb(24_23_35/0.35)]';

function Wordmark({ className }: { className?: string }) {
    return (
        <span className={cn('flex items-center gap-3', className)}>
            <AppLogoIcon className="size-8 shrink-0 text-primary" />
            <span className="font-display text-[22px] leading-none">
                ClearPopz
            </span>
            <span className="eyebrow hidden text-primary sm:inline">CRM</span>
        </span>
    );
}

function SectionHeading({
    eyebrow,
    children,
}: {
    eyebrow: string;
    children: ReactNode;
}) {
    return (
        <div className="hm-reveal flex max-w-[820px] flex-col gap-5">
            <span className="eyebrow flex items-center gap-3.5 tracking-[0.24em] text-primary">
                <span aria-hidden className="h-0.5 w-7 bg-signal" />
                {eyebrow}
            </span>
            <h2 className="font-display text-[clamp(40px,5.6vw,76px)] leading-none font-bold tracking-tight">
                {children}
                <span className="text-signal">.</span>
            </h2>
        </div>
    );
}

/** A static, illustrative picture of the dashboard — decoration, so hidden from screen readers. */
function ProductPreview() {
    const bars = [38, 52, 46, 70, 64, 92];

    return (
        <div
            aria-hidden
            className="hm-reveal overflow-hidden rounded-[28px] border border-foreground/10 bg-card shadow-[0_40px_80px_-40px_rgb(24_23_35/0.55)]"
        >
            <div className="flex items-center gap-2 bg-ink px-5 py-3.5">
                <span className="size-3 rounded-full bg-signal" />
                <span className="size-3 rounded-full bg-lime" />
                <span className="size-3 rounded-full bg-lilac" />
                <span className="ml-4 rounded-full bg-cream/10 px-4 py-1 font-mono text-[11px] text-cream/70">
                    crm.clearpopz.com/dashboard
                </span>
            </div>
            <div className="grid md:grid-cols-[220px_minmax(0,1fr)]">
                <div className="hidden flex-col gap-1.5 bg-teal p-5 text-cream md:flex">
                    <span className="mb-4 flex items-center gap-2.5">
                        <AppLogoIcon className="size-7 text-lime" />
                        <span className="font-display text-[17px]">
                            ClearPopz
                        </span>
                    </span>
                    {[
                        'Overview',
                        'Contacts',
                        'Companies',
                        'Deals',
                        'Orders',
                        'Tasks',
                    ].map((item, i) => (
                        <span
                            key={item}
                            className={cn(
                                'flex items-center justify-between rounded-full px-3.5 py-2 text-sm',
                                i === 0
                                    ? 'bg-lime font-semibold text-ink'
                                    : 'text-cream/85',
                            )}
                        >
                            {item}
                            <span className="font-mono text-[10px] opacity-60">
                                0{i + 1}
                            </span>
                        </span>
                    ))}
                </div>
                <div className="flex flex-col gap-5 bg-background p-5 md:p-8">
                    <div className="flex flex-col gap-2">
                        <span className="eyebrow text-primary">
                            01 — Overview
                        </span>
                        <span className="font-display text-[clamp(26px,3vw,40px)] leading-none">
                            Good morning<span className="text-signal">.</span>
                        </span>
                    </div>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                        {(
                            [
                                ['Revenue this month', 'AED 18,420', true],
                                ['Open pipeline', 'AED 42,900', false],
                                ['Tasks due', '04', false],
                            ] as const
                        ).map(([label, value, ink]) => (
                            <div
                                key={label}
                                className={cn(
                                    'flex flex-col gap-2 rounded-2xl border p-4',
                                    ink
                                        ? 'border-transparent bg-ink text-cream'
                                        : 'bg-card',
                                )}
                            >
                                <span className="eyebrow opacity-70">
                                    {label}
                                </span>
                                <span
                                    className={cn(
                                        'font-display text-[28px] leading-none tabular-nums',
                                        ink && 'text-lime',
                                    )}
                                >
                                    {value}
                                </span>
                            </div>
                        ))}
                    </div>
                    <div className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
                        <div className="flex flex-col gap-4 rounded-2xl border bg-card p-4">
                            <span className="eyebrow text-muted-foreground">
                                Revenue · 6 months
                            </span>
                            <div className="flex h-32 items-end gap-2.5">
                                {bars.map((height, i) => (
                                    <span
                                        key={i}
                                        className={cn(
                                            'flex-1 rounded-t-lg',
                                            i === bars.length - 1
                                                ? 'bg-primary'
                                                : 'bg-primary/20',
                                        )}
                                        style={{ height: `${height}%` }}
                                    />
                                ))}
                            </div>
                        </div>
                        <div className="flex flex-col rounded-2xl border bg-card p-4">
                            <span className="eyebrow mb-2 text-muted-foreground">
                                Latest orders
                            </span>
                            {(
                                [
                                    ['#2041', 'Jane Doe', 'Paid', 'AED 64.00'],
                                    ['#2040', 'Sam Rivera', 'Fulfilled', 'AED 128.50'],
                                    ['#2039', 'Acme Ltd', 'Pending', 'AED 412.00'],
                                ] as const
                            ).map(([number, name, status, total]) => (
                                <span
                                    key={number}
                                    className="flex items-center gap-3 border-t py-2.5 text-sm first:border-t-0"
                                >
                                    <span className="font-mono text-xs text-muted-foreground">
                                        {number}
                                    </span>
                                    <span className="min-w-0 flex-1 truncate font-medium">
                                        {name}
                                    </span>
                                    <span className="rounded-full bg-muted px-2.5 py-0.5 text-[11px] font-semibold">
                                        {status}
                                    </span>
                                    <span className="tabular-nums">
                                        {total}
                                    </span>
                                </span>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

/**
 * The public landing page at `/`. Sign-up is closed, so every call to action leads to the login
 * (or straight into the CRM when already signed in). Motion lives in the `hm-*` utilities.
 */
export default function Welcome() {
    const { auth } = usePage().props;
    const [menuOpen, setMenuOpen] = useState(false);
    const [word, setWord] = useState(0);

    useEffect(() => {
        const timer = setInterval(
            () => setWord((current) => (current + 1) % WORDS.length),
            2200,
        );

        return () => clearInterval(timer);
    }, []);

    const enter = auth.user
        ? { href: '/dashboard', label: 'Open the CRM' }
        : { href: '/login', label: 'Log in' };

    return (
        <>
            <Head title="One clear view of every customer" />
            <div
                id="top"
                className="relative overflow-x-clip bg-background text-foreground"
            >
                {/* ===== HEADER ===== */}
                <header className="sticky top-0 z-40 border-b bg-background/90 backdrop-blur-xl">
                    <div
                        className={cn(
                            SHELL,
                            'flex h-14 items-center justify-between gap-6 md:h-20',
                        )}
                    >
                        <Link href="/" aria-label="ClearPopz CRM home">
                            <Wordmark />
                        </Link>
                        <nav
                            aria-label="Main"
                            className="hidden items-center gap-9 lg:flex"
                        >
                            {NAV_LINKS.map(([href, label]) => (
                                <a
                                    key={href}
                                    href={href}
                                    className="text-base transition-colors hover:text-primary"
                                >
                                    {label}
                                </a>
                            ))}
                        </nav>
                        <div className="flex items-center gap-2">
                            <Button asChild className="hidden lg:inline-flex">
                                <Link href={enter.href}>
                                    {enter.label}
                                    <ArrowRight />
                                </Link>
                            </Button>
                            <button
                                type="button"
                                onClick={() => setMenuOpen((open) => !open)}
                                aria-label={
                                    menuOpen ? 'Close menu' : 'Open menu'
                                }
                                aria-expanded={menuOpen}
                                className="flex size-11 items-center justify-center rounded-full bg-ink text-cream lg:hidden"
                            >
                                {menuOpen ? (
                                    <X className="size-5" />
                                ) : (
                                    <Menu className="size-5" />
                                )}
                            </button>
                        </div>
                    </div>
                    {menuOpen && (
                        <nav
                            aria-label="Mobile"
                            className="hm-screen flex flex-col border-t px-5 pt-2 pb-6 lg:hidden"
                        >
                            {NAV_LINKS.map(([href, label]) => (
                                <a
                                    key={href}
                                    href={href}
                                    onClick={() => setMenuOpen(false)}
                                    className="border-b py-3 text-[28px] font-bold tracking-tight"
                                >
                                    {label}
                                </a>
                            ))}
                            <Button asChild className="mt-5">
                                <Link href={enter.href}>
                                    {enter.label}
                                    <ArrowRight />
                                </Link>
                            </Button>
                        </nav>
                    )}
                </header>

                <main>
                    {/* ===== HERO ===== */}
                    <section
                        className={cn(
                            SHELL,
                            'flex flex-col gap-6 pt-12 pb-10 md:gap-8 md:pt-20',
                        )}
                    >
                        <span className="eyebrow flex items-center gap-3.5 tracking-[0.24em] text-primary">
                            <span aria-hidden className="h-0.5 w-7 bg-signal" />
                            EVERY ORDER. EVERY CUSTOMER.
                        </span>
                        <h1
                            className="font-display text-[clamp(44px,8.4vw,120px)] leading-[1.04] font-bold tracking-tight"
                            aria-label="One clear view of every customer, order, deal and follow-up."
                        >
                            <span aria-hidden>
                                One clear view
                                <br />
                                of every{' '}
                                <span className="inline-grid text-left">
                                    {/* Reserves the width of the longest word so the line never jumps. */}
                                    <span className="invisible col-start-1 row-start-1 px-[0.06em] whitespace-nowrap">
                                        follow-up.
                                    </span>
                                    <span
                                        key={word}
                                        className="hm-word col-start-1 row-start-1 justify-self-start whitespace-nowrap"
                                    >
                                        <span className="bg-[linear-gradient(transparent_56%,var(--lime)_56%,var(--lime)_90%,transparent_90%)] px-[0.06em] text-primary dark:text-foreground">
                                            {WORDS[word]}
                                        </span>
                                        <span className="text-signal">.</span>
                                    </span>
                                </span>
                            </span>
                        </h1>
                        <div className="flex flex-wrap items-end justify-between gap-8">
                            <div className="flex max-w-[600px] flex-1 basis-[460px] flex-col gap-6.5">
                                <p className="text-[clamp(18px,1.5vw,21px)] leading-relaxed text-muted-foreground">
                                    Contacts, companies, deals and tasks in one
                                    calm workspace — and every order from your
                                    website lands beside the customer who placed
                                    it, the moment they check out.
                                </p>
                                <div className="flex flex-wrap gap-2.5">
                                    <Button size="xl" asChild>
                                        <Link href={enter.href}>
                                            {enter.label}
                                            <ArrowRight />
                                        </Link>
                                    </Button>
                                    <Button size="xl" variant="outline" asChild>
                                        <a href="#product">
                                            <CirclePlay />
                                            See it in action
                                        </a>
                                    </Button>
                                </div>
                            </div>
                            {/* floating live notifications */}
                            <div
                                aria-hidden
                                className="relative hidden h-[230px] flex-[0_0_470px] lg:block"
                            >
                                <div
                                    className={cn(
                                        'hm-toast hm-toast-1 absolute top-0 left-0 flex items-center gap-3 rounded-[18px] bg-card px-4 py-3 text-sm leading-snug',
                                        SOFT_SHADOW,
                                    )}
                                >
                                    <span className="flex size-9 items-center justify-center rounded-full bg-lime text-ink">
                                        <ShoppingBag className="size-[18px]" />
                                    </span>
                                    <span className="flex flex-col">
                                        <b className="font-semibold">
                                            New order #2041
                                        </b>
                                        <span className="text-xs text-muted-foreground">
                                            From the website · just now
                                        </span>
                                    </span>
                                </div>
                                <div className="hm-toast hm-toast-2 absolute top-14 right-0 flex items-center gap-3 rounded-[18px] bg-ink px-4 py-3 text-sm leading-snug text-cream shadow-[0_12px_30px_-12px_rgb(24_23_35/0.5)]">
                                    <span className="font-mono text-xl font-medium text-lime">
                                        AED 8,400
                                    </span>
                                    <span className="flex flex-col">
                                        <b className="font-semibold">
                                            Deal won
                                        </b>
                                        <span className="text-xs text-cream/70">
                                            Globex · wholesale
                                        </span>
                                    </span>
                                </div>
                                <div
                                    className={cn(
                                        'hm-toast hm-toast-3 absolute top-[118px] left-10 flex items-center gap-3 rounded-[18px] bg-card px-4 py-3 text-sm leading-snug',
                                        SOFT_SHADOW,
                                    )}
                                >
                                    <span className="flex size-9 items-center justify-center rounded-full bg-teal text-cream">
                                        <UserPlus className="size-4" />
                                    </span>
                                    <span className="flex flex-col">
                                        <b className="font-semibold">
                                            Jane Doe is now a customer
                                        </b>
                                        <span className="text-xs text-muted-foreground">
                                            Matched by email · first order
                                        </span>
                                    </span>
                                </div>
                                <div
                                    className={cn(
                                        'hm-toast hm-toast-4 absolute top-[172px] right-[18px] flex items-center gap-2.5 rounded-[18px] bg-lilac px-3.5 py-2.5 text-sm font-semibold text-ink',
                                        SOFT_SHADOW,
                                    )}
                                >
                                    <Check className="size-4" />
                                    Follow-up done: call Acme
                                </div>
                            </div>
                        </div>
                    </section>

                    {/* ===== PRODUCT PREVIEW ===== */}
                    <section
                        id="product"
                        aria-label="A preview of the CRM dashboard"
                        className={cn(SHELL, 'scroll-mt-24 pb-14 md:pb-24')}
                    >
                        <ProductPreview />
                    </section>

                    {/* ===== MODULES MARQUEE ===== */}
                    <section
                        aria-label="What the CRM covers"
                        className="overflow-hidden bg-ink py-6 text-cream"
                    >
                        <div className="hm-marquee flex w-max gap-14 text-[clamp(22px,2.6vw,34px)] font-bold tracking-tight whitespace-nowrap">
                            {[0, 1].flatMap((rep) =>
                                MODULES.flatMap((name, i) => [
                                    <span
                                        key={`${rep}-n-${i}`}
                                        aria-hidden={rep > 0}
                                    >
                                        {name}
                                    </span>,
                                    <span
                                        key={`${rep}-s-${i}`}
                                        aria-hidden
                                        className={
                                            [
                                                'text-lime',
                                                'text-signal',
                                                'text-lilac',
                                            ][i % 3]
                                        }
                                    >
                                        ✦
                                    </span>,
                                ]),
                            )}
                        </div>
                    </section>

                    {/* ===== HOW IT WORKS ===== */}
                    <section
                        id="how"
                        className={cn(
                            SHELL,
                            'flex scroll-mt-24 flex-col gap-10 py-16 md:py-24 lg:py-28',
                        )}
                    >
                        <SectionHeading eyebrow="FROM CHECKOUT TO CRM">
                            Your website does the data entry
                        </SectionHeading>
                        <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
                            <ol className="flex flex-col">
                                {(
                                    [
                                        [
                                            'A customer checks out',
                                            'Your website sends the order to the CRM in one request, the moment it is placed.',
                                        ],
                                        [
                                            'The customer is matched',
                                            'Known email? The order joins their history. New email? A contact, and their company, is created for you.',
                                        ],
                                        [
                                            'Your team follows up',
                                            'The order shows up with its items, totals and address — ready for a note, a call or a task.',
                                        ],
                                    ] as const
                                ).map(([title, body], i) => (
                                    <li
                                        key={title}
                                        className="hm-reveal flex gap-5 border-t border-foreground/85 py-6"
                                    >
                                        <span className="font-mono text-sm text-primary">
                                            0{i + 1}
                                        </span>
                                        <span className="flex flex-col gap-1.5">
                                            <span className="text-[22px] leading-tight font-bold tracking-tight">
                                                {title}
                                            </span>
                                            <span className="text-muted-foreground">
                                                {body}
                                            </span>
                                        </span>
                                    </li>
                                ))}
                            </ol>
                            <div className="hm-reveal flex flex-col gap-4 rounded-[28px] bg-ink p-6 text-cream md:p-8">
                                <span className="flex items-center justify-between font-mono text-[11px] tracking-[0.2em] text-lime">
                                    ORDER API
                                    <span className="rounded-full bg-lime px-2.5 py-0.5 tracking-normal text-ink">
                                        201 Created
                                    </span>
                                </span>
                                <pre className="overflow-x-auto font-mono text-[13px] leading-relaxed text-cream/90">
                                    {`POST /api/v1/orders
Authorization: Bearer <your key>

{
  "external_id": "2041",
  "status": "paid",
  "customer": {
    "email": "jane@example.com",
    "first_name": "Jane"
  },
  "items": [
    { "name": "Popz Classic",
      "quantity": 2, "unit_price": 12.50 }
  ],
  "total": 29.99
}`}
                                </pre>
                                <span className="border-t border-cream/15 pt-4 text-sm text-cream/70">
                                    Send the same order again and it updates in
                                    place, so retries and status changes are
                                    safe.
                                </span>
                            </div>
                        </div>
                    </section>

                    {/* ===== FEATURES ===== */}
                    <section
                        id="features"
                        className={cn(
                            SHELL,
                            'flex scroll-mt-24 flex-col gap-9 pb-16 md:pb-24 lg:pb-28',
                        )}
                    >
                        <SectionHeading eyebrow="EVERYTHING IN ONE PLACE">
                            The whole relationship, on one page
                        </SectionHeading>
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                            <article className="hm-tile flex flex-col gap-3.5 rounded-[28px] bg-teal p-7 text-cream sm:col-span-2">
                                <span className="font-mono text-[11px] tracking-[0.2em] text-lime">
                                    PIPELINE
                                </span>
                                <h3 className="text-[30px] leading-tight font-bold tracking-tight">
                                    Every deal, from first hello to won.
                                </h3>
                                <div className="mt-auto flex flex-col gap-2.5 pt-4">
                                    {(
                                        [
                                            ['Qualified', 82, 'var(--lime)'],
                                            ['Proposal', 56, 'var(--lilac)'],
                                            ['Negotiation', 31, 'var(--cream)'],
                                        ] as const
                                    ).map(([name, pct, colour]) => (
                                        <span
                                            key={name}
                                            className="flex flex-col gap-1.5 text-[13px]"
                                        >
                                            <span className="flex justify-between">
                                                <span>{name}</span>
                                                <span className="font-mono">
                                                    {pct}%
                                                </span>
                                            </span>
                                            <span className="h-2 overflow-hidden rounded-full bg-cream/15">
                                                <span
                                                    className="hm-bar"
                                                    style={
                                                        {
                                                            '--w': `${pct}%`,
                                                            background: colour,
                                                        } as CSSProperties
                                                    }
                                                />
                                            </span>
                                        </span>
                                    ))}
                                </div>
                            </article>

                            <article className="hm-tile flex flex-col gap-3.5 rounded-[28px] border bg-card p-7">
                                <span className="font-mono text-[11px] tracking-[0.2em] text-primary">
                                    CONTACTS
                                </span>
                                <h3 className="text-2xl leading-tight font-bold tracking-tight">
                                    Know who you are talking to.
                                </h3>
                                <p className="text-sm text-muted-foreground">
                                    Orders, deals, lifetime value and every
                                    conversation on one record.
                                </p>
                                <div className="mt-auto flex -space-x-2 pt-4">
                                    {['JD', 'SR', 'AL', 'NB'].map(
                                        (initials, i) => (
                                            <span
                                                key={initials}
                                                className={cn(
                                                    'flex size-10 items-center justify-center rounded-full border-2 border-card text-xs font-semibold text-ink',
                                                    [
                                                        'bg-lime',
                                                        'bg-lilac',
                                                        'bg-cream',
                                                        'bg-electric',
                                                    ][i],
                                                )}
                                            >
                                                {initials}
                                            </span>
                                        ),
                                    )}
                                </div>
                            </article>

                            <article className="hm-tile flex flex-col gap-3.5 rounded-[28px] bg-lime p-7 text-ink">
                                <span className="font-mono text-[11px] tracking-[0.2em]">
                                    ORDERS
                                </span>
                                <h3 className="text-2xl leading-tight font-bold tracking-tight">
                                    Straight from your checkout.
                                </h3>
                                <p className="text-sm text-ink/75">
                                    Items, totals, addresses and status — no
                                    copy and paste.
                                </p>
                                <span className="mt-auto pt-4 font-display text-[44px] leading-none tabular-nums">
                                    #2041
                                </span>
                            </article>

                            <article className="hm-tile flex flex-col gap-3.5 rounded-[28px] bg-lilac p-7 text-ink">
                                <span className="font-mono text-[11px] tracking-[0.2em]">
                                    TASKS
                                </span>
                                <h3 className="text-2xl leading-tight font-bold tracking-tight">
                                    Nothing slips through.
                                </h3>
                                <ul className="mt-auto flex flex-col gap-2 pt-4 text-sm">
                                    {(
                                        [
                                            ['Call Acme back', true],
                                            ['Send price list', true],
                                            ['Chase invoice', false],
                                        ] as const
                                    ).map(([task, done]) => (
                                        <li
                                            key={task}
                                            className="flex items-center gap-2.5"
                                        >
                                            <span
                                                className={cn(
                                                    'flex size-5 items-center justify-center rounded-full border-2 border-ink',
                                                    done && 'bg-ink text-lilac',
                                                )}
                                            >
                                                {done && (
                                                    <Check className="size-3" />
                                                )}
                                            </span>
                                            <span
                                                className={cn(
                                                    done &&
                                                        'line-through opacity-60',
                                                )}
                                            >
                                                {task}
                                            </span>
                                        </li>
                                    ))}
                                </ul>
                            </article>

                            <article className="hm-tile flex flex-col gap-3.5 rounded-[28px] bg-ink p-7 text-cream sm:col-span-2">
                                <span className="font-mono text-[11px] tracking-[0.2em] text-lime">
                                    ACTIVITY
                                </span>
                                <h3 className="text-[30px] leading-tight font-bold tracking-tight">
                                    Notes, calls, emails and meetings — in
                                    order.
                                </h3>
                                <div className="mt-auto flex flex-col pt-4 text-sm">
                                    {(
                                        [
                                            ['Call', 'Agreed wholesale terms with Sam.'],
                                            ['Order', 'Placed order #2041 on the website.'],
                                            ['Note', 'Prefers delivery before noon.'],
                                        ] as const
                                    ).map(([type, body]) => (
                                        <span
                                            key={body}
                                            className="flex items-center gap-3 border-t border-cream/15 py-2.5"
                                        >
                                            <span className="w-12 font-mono text-[11px] tracking-[0.1em] text-lime uppercase">
                                                {type}
                                            </span>
                                            <span className="text-cream/85">
                                                {body}
                                            </span>
                                        </span>
                                    ))}
                                </div>
                            </article>

                            <article className="hm-tile flex flex-col gap-3.5 rounded-[28px] border bg-card p-7">
                                <span className="font-mono text-[11px] tracking-[0.2em] text-primary">
                                    COMPANIES
                                </span>
                                <h3 className="text-2xl leading-tight font-bold tracking-tight">
                                    See the whole account.
                                </h3>
                                <p className="text-sm text-muted-foreground">
                                    Everyone at a business, their deals and
                                    what they have spent, together.
                                </p>
                                <Handshake className="mt-auto size-10 text-primary" />
                            </article>
                        </div>
                    </section>

                    {/* ===== PROOF ===== */}
                    <section className="bg-teal text-cream">
                        <div
                            className={cn(
                                SHELL,
                                'grid grid-cols-2 gap-6 py-14 md:py-20 lg:grid-cols-4',
                            )}
                        >
                            {(
                                [
                                    ['1', 'request per order, from any website'],
                                    ['0', 'duplicate customers — matched by email'],
                                    ['6', 'pipeline stages, lead to won'],
                                    ['5', 'kinds of activity on every record'],
                                ] as const
                            ).map(([value, label]) => (
                                <div
                                    key={label}
                                    className="flex min-w-0 flex-col gap-1.5 border-t-2 border-cream pt-4"
                                >
                                    <span className="text-[clamp(40px,5vw,72px)] leading-[0.95] font-bold tracking-tight text-lime">
                                        {value}
                                    </span>
                                    <span className="text-base text-cream/85">
                                        {label}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </section>

                    {/* ===== FINAL CTA ===== */}
                    <section className="px-3 pt-6 pb-10 md:px-12 md:pt-12 md:pb-16">
                        <div className="hm-cta-box relative mx-auto flex max-w-[1344px] flex-col gap-6 overflow-hidden rounded-[36px] bg-ink px-6 pt-10 pb-40 text-cream md:px-16 md:pt-16 md:pb-48 lg:px-24 lg:pt-24 lg:pb-52">
                            <span className="eyebrow flex items-center gap-3.5 tracking-[0.24em] text-lime">
                                <span
                                    aria-hidden
                                    className="h-0.5 w-7 bg-signal"
                                />
                                READY WHEN YOU ARE
                            </span>
                            <h2 className="max-w-[900px] font-display text-[clamp(48px,8vw,120px)] leading-[0.95] font-bold tracking-tight">
                                Know every customer
                                <span className="text-signal">.</span>
                            </h2>
                            <div className="relative z-10 flex flex-wrap gap-2.5">
                                <Button size="xl" variant="spark" asChild>
                                    <Link href={enter.href}>
                                        {enter.label}
                                        <ArrowRight />
                                    </Link>
                                </Button>
                            </div>
                            {/* The bubble mark bleeding up over the bottom edge; it rises on hover. */}
                            <div
                                aria-hidden
                                className="pointer-events-none absolute right-2 bottom-0 w-[clamp(220px,32vw,440px)] translate-y-[38%] md:right-10"
                            >
                                <AppLogoIcon className="hm-peek block h-auto w-full text-lime" />
                            </div>
                        </div>
                    </section>
                </main>

                {/* ===== FOOTER ===== */}
                <footer className="bg-ink text-cream">
                    <div aria-hidden className="h-1.5 bg-spectrum" />
                    <div
                        className={cn(SHELL, 'flex flex-col gap-10 pt-13 pb-8')}
                    >
                        <div className="flex flex-wrap justify-between gap-10">
                            <div className="flex max-w-[360px] flex-1 basis-[260px] flex-col gap-4">
                                <span className="flex items-center gap-3">
                                    <AppLogoIcon className="size-9 text-lime" />
                                    <span className="font-display text-[26px] leading-none">
                                        ClearPopz
                                    </span>
                                </span>
                                <span className="text-[15px] text-cream/70">
                                    Contacts, companies, deals, orders and
                                    tasks — in one clear CRM.
                                </span>
                            </div>
                            <div className="flex flex-col gap-2.5 text-[15px]">
                                <span className="font-mono text-[11px] tracking-[0.2em] text-cream/50">
                                    EXPLORE
                                </span>
                                {NAV_LINKS.map(([href, label]) => (
                                    <a
                                        key={href}
                                        href={href}
                                        className="text-cream/90 hover:text-cream"
                                    >
                                        {label}
                                    </a>
                                ))}
                                <Link
                                    href={enter.href}
                                    className="text-cream/90 hover:text-cream"
                                >
                                    {enter.label}
                                </Link>
                            </div>
                        </div>
                        <div className="eyebrow flex flex-wrap justify-between gap-3 border-t border-cream/15 pt-5 tracking-[0.2em] text-cream/50">
                            <span>EVERY ORDER. EVERY CUSTOMER.</span>
                            <span>© {new Date().getFullYear()} CLEARPOPZ</span>
                        </div>
                    </div>
                </footer>
            </div>
        </>
    );
}
