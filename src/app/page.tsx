import Link from "next/link";
import { and, asc, desc, eq, inArray, sql } from "drizzle-orm";
import { db } from "@/db";
import { rooms, topicLikes, topics, users } from "@/db/schema";
import { Avatar, FounderChip, RankBadge } from "@/components/ui";
import { PostRow } from "@/components/post-row";
import { BrandMark } from "@/components/brand";
import { Bloom, FlowerMandala } from "@/components/flower";
import { CodeRain } from "@/components/code-rain";
import { Reveal } from "@/components/reveal";
import { EmptyState, RoomGlyph, buttonClass } from "@/components/primitives";
import {
  ActivityIcon,
  ArrowRightIcon,
  ChatIcon,
  ClockIcon,
  FlowerIcon,
  DevicesIcon,
  FeedIcon,
  ForumIcon,
  LockIcon,
  MailIcon,
  PencilIcon,
  PlayIcon,
  ShieldCheckIcon,
  SparkIcon,
  UsersIcon,
  ZapIcon,
} from "@/components/icons";
import { FOUNDING_LIMIT, getSeatStats } from "@/lib/access";
import { getSessionUser } from "@/lib/auth";
import { getRank } from "@/lib/ranks";
import { roomDisplay } from "@/lib/rooms";
import { getHiddenUserIds } from "@/lib/social";
import { avatarUrlFor, serializeTopic, serializeUser, timeAgo, type PublicUser } from "@/lib/utils";

export const dynamic = "force-dynamic";

const SPACES = [
  { href: "/", label: "Feed", Icon: FeedIcon },
  { href: "/forum", label: "Forum", Icon: ForumIcon },
  { href: "/chat", label: "Rooms", Icon: ChatIcon },
  { href: "/messages", label: "Messages", Icon: MailIcon },
  { href: "/players", label: "People", Icon: UsersIcon },
];

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ sort?: string }>;
}) {
  const { sort } = await searchParams;
  const popular = sort === "popular";
  const user = await getSessionUser();

  const [feeds, topRows, founderRows, roomRows, seats, counts] = await Promise.all([
    db
      .select({ topic: topics, author: users })
      .from(topics)
      .innerJoin(users, eq(topics.userId, users.id))
      .where(eq(users.isBot, false))
      .orderBy(
        popular ? desc(topics.likes) : desc(topics.lastActivityAt),
        desc(topics.lastActivityAt),
      )
      .limit(10),
    db
      .select()
      .from(users)
      .where(eq(users.isBot, false))
      .orderBy(desc(users.xp))
      .limit(5),
    db
      .select()
      .from(users)
      .where(eq(users.isBot, false))
      .orderBy(asc(users.id))
      .limit(FOUNDING_LIMIT),
    db.select().from(rooms).orderBy(asc(rooms.id)),
    getSeatStats(),
    db.execute(sql`
      select
        (select count(*)::int from users where is_bot = false) as members,
        (select count(*)::int
           from topics t join users u on u.id = t.user_id
          where u.is_bot = false) as conversations,
        (select count(*)::int
           from messages m join users u on u.id = m.user_id
          where u.is_bot = false) as messages
    `),
  ]);

  const hidden = user ? await getHiddenUserIds(user.id) : new Set<number>();
  const visibleTopics = feeds.filter((row) => !hidden.has(row.author.id));
  const topicIds = visibleTopics.map((r) => r.topic.id);
  const likedRows =
    user && topicIds.length > 0
      ? await db
          .select({ topicId: topicLikes.topicId })
          .from(topicLikes)
          .where(and(eq(topicLikes.userId, user.id), inArray(topicLikes.topicId, topicIds)))
      : [];
  const liked = new Set(likedRows.map((r) => r.topicId));
  const topMembers = topRows.filter((u) => !hidden.has(u.id)).map(serializeUser);
  const founders = founderRows.filter((u) => !hidden.has(u.id));
  const stats = counts.rows[0] as unknown as {
    members: number;
    conversations: number;
    messages: number;
  };
  const publicUser: PublicUser | null = user ? serializeUser(user) : null;

  return (
    <div>
      {/* ---------------- Cinematic hero ---------------- */}
      <section className="relative overflow-hidden border-b border-line">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(900px_520px_at_78%_8%,rgba(255,61,110,0.2),transparent_62%),radial-gradient(700px_480px_at_8%_92%,rgba(255,61,110,0.1),transparent_60%)]"
        />
        <CodeRain className="absolute inset-0 opacity-70 [mask-image:radial-gradient(78%_78%_at_58%_38%,black,transparent)]" />
        <div className="page-shell relative grid items-center gap-12 py-14 sm:py-20 lg:grid-cols-[minmax(0,1.02fr)_minmax(0,0.98fr)] lg:gap-8 lg:py-24">
          <div className="min-w-0">
            <p className="inline-flex items-center gap-2 rounded-full border border-line-strong/70 bg-[rgba(255,61,110,0.09)] py-1.5 pl-2.5 pr-3.5 text-[12px] font-medium text-royal shadow-[0_0_20px_rgba(255,61,110,0.14)]">
              <FlowerIcon size={14} />
              Where the wild web blooms
            </p>
            <h1 className="display-title mt-6 text-[2.6rem] leading-[1.04] text-fg sm:text-6xl lg:text-[4.4rem]">
              <span className="text-gradient-royal">BlazeZoneX</span>
              <span className="mt-1 block">
                The wild web,
                <br />
                in full bloom.
              </span>
            </h1>
            <p className="mt-6 max-w-xl text-base leading-relaxed text-muted sm:text-[17px]">
              Plant a post and watch a whole garden grow — a permanent forum,
              live rooms, private groups and the people who matter, blooming
              together in one wild place. Click anywhere. Flowers happen.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              {publicUser ? (
                <Link href="/forum/new" className={buttonClass("primary", "lg")}>
                  Start Now <ArrowRightIcon size={16} />
                </Link>
              ) : (
                <Link
                  href={seats.open ? "/register" : "/register#waitlist"}
                  className={buttonClass("primary", "lg")}
                >
                  Start Now <ArrowRightIcon size={16} />
                </Link>
              )}
              <a href="#showcase" className={buttonClass("secondary", "lg")}>
                <PlayIcon size={15} className="text-royal" /> Watch Demo
              </a>
              {publicUser ? (
                <Link
                  href="/chat"
                  className="tap-target inline-flex items-center gap-1.5 px-2 py-2 text-sm font-medium text-muted transition-colors hover:text-royal"
                >
                  Open rooms <ArrowRightIcon size={14} />
                </Link>
              ) : (
                <Link
                  href="/forum"
                  className="tap-target inline-flex items-center gap-1.5 px-2 py-2 text-sm font-medium text-muted transition-colors hover:text-royal"
                >
                  Read the forum <ArrowRightIcon size={14} />
                </Link>
              )}
            </div>
            <p className="mono-meta mt-6">
              {stats.members} {stats.members === 1 ? "member" : "members"} ·{" "}
              {stats.conversations} {stats.conversations === 1 ? "conversation" : "conversations"} ·{" "}
              {seats.open ? `${seats.left} founding ${seats.left === 1 ? "seat" : "seats"} open` : "Founding membership closed"}
            </p>

            <div className="glass-card mt-8 max-w-xl rounded-2xl p-5">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-medium text-fg">Founding membership</p>
                  <p className="mt-1 text-xs leading-relaxed text-muted">
                    The first ten members shape BlazeZoneX and keep a permanent Founding badge.
                  </p>
                </div>
                <SparkIcon size={18} className="shrink-0 text-royal" />
              </div>
              <div className="mt-5 grid grid-cols-10 gap-1.5" aria-hidden="true">
                {Array.from({ length: seats.max }, (_, i) => (
                  <span
                    key={i}
                    className={
                      i < seats.taken
                        ? "h-1.5 rounded-full bg-gradient-to-r from-accent to-royal shadow-[0_0_8px_rgba(255,61,110,0.7)]"
                        : "h-1.5 rounded-full border border-line-strong/50 bg-transparent"
                    }
                  />
                ))}
              </div>
              <div className="mt-3 flex items-center justify-between">
                <p className="mono-meta">
                  {seats.taken}/{seats.max} claimed
                </p>
                <Link
                  href="/register"
                  className="text-xs font-medium text-royal transition-colors hover:text-fg hover:underline"
                >
                  {seats.open ? "Claim a seat" : "View waitlist"}
                </Link>
              </div>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-[540px] lg:max-w-none">
            <FlowerMandala />
            <Bloom size={54} variant="flame" delay={0.45} className="absolute -left-1 top-8 hidden sm:block" />
            <Bloom size={42} variant="gold" delay={0.7} className="absolute bottom-10 right-0 hidden sm:block" />
            <Bloom size={34} variant="pink" delay={1.0} className="absolute -bottom-2 left-[16%] hidden lg:block" />
          </div>
        </div>
      </section>

      {/* ---------------- Feature cards ---------------- */}
      <section id="features" aria-labelledby="features-heading" className="scroll-mt-24">
        <div className="page-shell py-14 sm:py-16">
          <Reveal className="mx-auto max-w-2xl text-center">
            <p className="eyebrow">Why BlazeZoneX</p>
            <h2 id="features-heading" className="display-title mt-3 text-3xl text-fg sm:text-4xl">
              Made to be returned to.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-muted sm:text-[15px]">
              Everything here is real and already works: sign in, write, reply,
              gather — on any device you own.
            </p>
          </Reveal>
          <ul className="mt-10 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {[
              {
                Icon: ZapIcon,
                title: "Instant Access",
                body: "Sign in and pick up right where you left off — the feed, your rooms and your messages, with no learning curve.",
              },
              {
                Icon: ShieldCheckIcon,
                title: "Secure Storage",
                body: "Your permanent posts live on the forum, accounts are protected by hashed passwords and rate-limited sign-in, and the Vault stays passcode-sealed.",
              },
              {
                Icon: FlowerIcon,
                title: "Premium Experience",
                body: "A calm, considered space with reputation earned by contributing — never bought, never gamed by an algorithm.",
              },
              {
                Icon: DevicesIcon,
                title: "Across Devices",
                body: "Fully responsive on phone, tablet and desktop, with touch-friendly controls and a bottom tab bar on mobile.",
              },
            ].map(({ Icon, title, body }) => (
              <Reveal as="li" key={title} className="h-full">
                <div className="glass-card group h-full rounded-2xl p-6 transition-all duration-300 hover:-translate-y-1 hover:border-line-strong hover:shadow-[0_20px_50px_rgba(0,0,0,0.45),0_0_36px_rgba(255,61,110,0.22)]">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-line-strong/60 bg-[rgba(255,61,110,0.12)] text-royal shadow-[0_0_20px_rgba(255,61,110,0.22)] transition-shadow group-hover:shadow-[0_0_28px_rgba(255,61,110,0.4)]">
                    <Icon size={20} />
                  </span>
                  <h3 className="mt-5 text-[15px] font-semibold text-fg">{title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted">{body}</p>
                </div>
              </Reveal>
            ))}
          </ul>
        </div>
      </section>

      {/* ---------------- Product showcase ---------------- */}
      <section id="showcase" aria-labelledby="showcase-heading" className="relative scroll-mt-24 overflow-hidden border-y border-line">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(760px_440px_at_18%_50%,rgba(255,61,110,0.13),transparent_62%)]"
        />
        <div className="page-shell relative grid items-center gap-12 py-14 sm:py-20 lg:grid-cols-2 lg:gap-16">
          <Reveal className="[perspective:1400px]">
            <div className="glass-card overflow-hidden rounded-2xl shadow-[0_30px_80px_rgba(0,0,0,0.55),0_0_50px_rgba(255,61,110,0.12)] lg:[transform:rotateY(-9deg)_rotateX(3deg)]">
              <div className="flex items-center gap-3 border-b border-line px-4 py-3">
                <BrandMark size={22} />
                <span className="text-[13px] font-semibold text-fg">
                  Blaze<span className="text-gradient-royal">ZoneX</span>
                </span>
                <span className="ml-auto flex items-center gap-1.5" aria-hidden="true">
                  <span className="h-2 w-2 rounded-full bg-[rgba(255,138,61,0.5)]" />
                  <span className="h-2 w-2 rounded-full bg-[rgba(255,138,61,0.35)]" />
                  <span className="h-2 w-2 rounded-full bg-[rgba(255,138,61,0.2)]" />
                </span>
              </div>
              <div className="grid sm:grid-cols-[132px_minmax(0,1fr)]">
                <div className="hidden border-r border-line p-3 sm:block" aria-hidden="true">
                  {SPACES.map(({ label, Icon }, index) => (
                    <span
                      key={label}
                      className={
                        index === 0
                          ? "mb-0.5 flex items-center gap-2 rounded-md bg-[rgba(255,61,110,0.16)] px-2 py-1.5 text-[11px] font-medium text-fg"
                          : "mb-0.5 flex items-center gap-2 rounded-md px-2 py-1.5 text-[11px] text-muted"
                      }
                    >
                      <Icon size={12} className={index === 0 ? "text-royal" : undefined} />
                      {label}
                    </span>
                  ))}
                </div>
                <div className="min-w-0 p-4">
                  <p className="text-[13px] font-medium text-fg">Latest conversations</p>
                  <div className="mt-2 divide-y divide-line/70">
                    {visibleTopics.slice(0, 3).map(({ topic, author }) => (
                      <Link
                        key={topic.id}
                        href={`/forum/${topic.id}`}
                        className="group flex items-start gap-3 py-3"
                      >
                        <Avatar name={author.username} size={28} dev={author.isDev} avatarUrl={avatarUrlFor(author)} />
                        <span className="min-w-0">
                          <span className="block truncate text-[13px] font-medium text-fg group-hover:text-royal">
                            {topic.title}
                          </span>
                          <span className="mt-0.5 block truncate text-[11px] text-subtle">
                            {author.username} · {timeAgo(topic.createdAt)} · {topic.replyCount}{" "}
                            {topic.replyCount === 1 ? "reply" : "replies"}
                          </span>
                        </span>
                      </Link>
                    ))}
                    {visibleTopics.length === 0 && (
                      <p className="py-4 text-xs leading-relaxed text-subtle">
                        The feed is alive with real posts from real members — the next one can be yours.
                      </p>
                    )}
                  </div>
                  <p className="mono-meta mt-1 border-t border-line pt-3">
                    {stats.members} members · {stats.conversations} conversations · live, never seeded
                  </p>
                </div>
              </div>
            </div>
          </Reveal>

          <Reveal>
            <p className="eyebrow">More Than Just Posting</p>
            <h2 id="showcase-heading" className="display-title mt-3 text-3xl text-fg sm:text-4xl">
              A Whole Garden in One Place
            </h2>
            <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-muted">
              BlazeZoneX keeps the conversations that matter — the permanent
              posts worth returning to, the fleeting rooms that clear themselves,
              and the private circles where only your people can see you.
            </p>
            <ul className="mt-7 space-y-4">
              {[
                {
                  Icon: ForumIcon,
                  title: "A permanent forum",
                  body: "Ideas, questions and stories that stay — written by real members, with reputation earned by contributing.",
                },
                {
                  Icon: ClockIcon,
                  title: "Rooms and the Vault",
                  body: "Public rooms clear after three hours. The passcode-sealed Vault clears after fourteen minutes.",
                },
                {
                  Icon: UsersIcon,
                  title: "Groups and direct messages",
                  body: "Private groups with roles and invitations, plus one-to-one messages and friend requests.",
                },
              ].map(({ Icon, title, body }) => (
                <li key={title} className="flex gap-3.5">
                  <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-line-strong/60 bg-[rgba(255,61,110,0.1)] text-royal shadow-[0_0_16px_rgba(255,61,110,0.18)]">
                    <Icon size={16} />
                  </span>
                  <span>
                    <span className="block text-sm font-medium text-fg">{title}</span>
                    <span className="mt-1 block max-w-md text-sm leading-relaxed text-muted">{body}</span>
                  </span>
                </li>
              ))}
            </ul>
            <div className="mt-8">
              <Link href="/forum" className={buttonClass("primary", "md")}>
                Explore Features <ArrowRightIcon size={15} />
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ---------------- Feed + rails ---------------- */}
      <div className="page-shell grid gap-10 py-9 lg:grid-cols-[168px_minmax(0,1fr)_272px]">
        <aside className="hidden lg:block">
          <nav aria-label="Spaces" className="sticky top-24 space-y-0.5">
            <p className="eyebrow mb-3 px-2">Spaces</p>
            {SPACES.map(({ href, label, Icon }, index) => (
              <Link
                key={href}
                href={href}
                aria-current={index === 0 ? "page" : undefined}
                className={
                  index === 0
                    ? "flex items-center gap-2.5 rounded-md bg-[rgba(255,61,110,0.055)] px-2.5 py-2 text-[13px] font-medium text-fg"
                    : "flex items-center gap-2.5 rounded-md px-2.5 py-2 text-[13px] text-muted transition-colors hover:bg-[rgba(255,61,110,0.035)] hover:text-fg"
                }
              >
                <Icon size={15} />
                {label}
              </Link>
            ))}
            <div className="my-4 hairline" />
            {publicUser ? (
              <Link
                href="/forum/new"
                className="flex items-center gap-2.5 rounded-md border border-line px-2.5 py-2 text-[13px] text-muted transition-colors hover:border-line-strong hover:text-fg"
              >
                <PencilIcon size={15} /> New post
              </Link>
            ) : (
              <Link
                href="/register"
                className="flex items-center gap-2.5 rounded-md border border-line px-2.5 py-2 text-[13px] text-muted transition-colors hover:border-line-strong hover:text-fg"
              >
                <SparkIcon size={15} /> Join BlazeZoneX
              </Link>
            )}
          </nav>
        </aside>

        <section aria-labelledby="feed-heading">
          {publicUser && (
            <Link
              href="/forum/new"
              className="mb-5 flex items-center gap-3 rounded-xl border border-line bg-panel px-4 py-3.5 transition-colors hover:border-line-strong"
            >
              <Avatar name={publicUser.username} size={32} dev={publicUser.dev} avatarUrl={avatarUrlFor(publicUser)} />
              <span className="flex-1 text-sm text-subtle">
                Share something with the community…
              </span>
              <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-line text-muted">
                <PencilIcon size={14} />
              </span>
            </Link>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-3">
            <h2 id="feed-heading" className="text-sm font-medium text-fg">
              {popular ? "Popular conversations" : "Latest conversations"}
            </h2>
            <div className="flex items-center gap-1 rounded-lg border border-line p-0.5">
              <Link
                href="/"
                className={
                  popular
                    ? "rounded-md px-2.5 py-1 text-[11px] text-muted transition-colors hover:text-fg"
                    : "rounded-md bg-[rgba(255,61,110,0.16)] px-2.5 py-1 text-[11px] font-medium text-fg shadow-[inset_0_0_0_1px_rgba(255,138,61,0.2)]"
                }
              >
                Latest
              </Link>
              <Link
                href="/?sort=popular"
                className={
                  popular
                    ? "rounded-md bg-[rgba(255,61,110,0.16)] px-2.5 py-1 text-[11px] font-medium text-fg shadow-[inset_0_0_0_1px_rgba(255,138,61,0.2)]"
                    : "rounded-md px-2.5 py-1 text-[11px] text-muted transition-colors hover:text-fg"
                }
              >
                Popular
              </Link>
            </div>
          </div>

          {visibleTopics.length === 0 ? (
            <EmptyState
              className="mt-5"
              icon={<ForumIcon size={18} />}
              title="The first conversation is yours"
              description="BlazeZoneX only shows real posts from real members. There is no seeded feed and no invented activity."
              action={
                <Link
                  href={publicUser ? "/forum/new" : "/register"}
                  className={buttonClass("primary", "sm")}
                >
                  {publicUser ? "Start a conversation" : "Join and start one"}
                </Link>
              }
            />
          ) : (
            <div className="divide-y divide-line">
              {visibleTopics.map(({ topic, author }) => (
                <PostRow
                  key={topic.id}
                  topic={serializeTopic(topic, author)}
                  user={publicUser}
                  liked={liked.has(topic.id)}
                />
              ))}
            </div>
          )}

          <div className="mt-4 flex justify-end">
            <Link
              href="/forum"
              className="tap-target inline-flex items-center gap-1.5 rounded-md px-2 py-1.5 text-xs font-medium text-muted transition-colors hover:bg-[rgba(255,61,110,0.04)] hover:text-fg"
            >
              Open the full forum <ArrowRightIcon size={13} />
            </Link>
          </div>
        </section>

        <aside className="space-y-8">
          <section aria-labelledby="rooms-heading">
            <div className="flex items-center justify-between border-b border-line pb-2.5">
              <h2 id="rooms-heading" className="text-sm font-medium text-fg">
                Rooms
              </h2>
              <Link
                href="/chat"
                className="tap-target -mr-1 rounded px-1 text-[11px] text-subtle transition-colors hover:text-fg"
              >
                All rooms
              </Link>
            </div>
            <div className="mt-2 divide-y divide-line/70">
              {roomRows.map((room) => {
                const display = roomDisplay(room);
                return (
                  <Link
                    key={room.slug}
                    href={`/chat/${room.slug}`}
                    className="group flex items-start gap-3 py-3 transition-colors hover:bg-[rgba(255,61,110,0.02)]"
                  >
                    <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-line text-muted transition-colors group-hover:text-fg">
                      <RoomGlyph icon={display.icon} size={14} />
                    </span>
                    <span className="min-w-0">
                      <span className="flex items-center gap-1.5 text-[13px] font-medium text-fg">
                        {display.name}
                        {room.isVault && <LockIcon size={11} className="text-subtle" />}
                      </span>
                      <span className="mt-0.5 line-clamp-2 text-xs leading-relaxed text-muted">
                        {display.description}
                      </span>
                    </span>
                  </Link>
                );
              })}
            </div>
          </section>

          <section aria-labelledby="people-heading">
            <div className="flex items-center justify-between border-b border-line pb-2.5">
              <h2 id="people-heading" className="text-sm font-medium text-fg">
                Top members
              </h2>
              <Link
                href="/players"
                className="tap-target -mr-1 rounded px-1 text-[11px] text-subtle transition-colors hover:text-fg"
              >
                All members
              </Link>
            </div>
            <div className="mt-2 divide-y divide-line/70">
              {topMembers.map((member) => (
                <Link
                  key={member.id}
                  href={`/players/${encodeURIComponent(member.username)}`}
                  className="flex items-center gap-2.5 py-2.5 transition-colors hover:bg-[rgba(255,61,110,0.02)]"
                >
                  <Avatar name={member.username} size={26} dev={member.dev} avatarUrl={avatarUrlFor(member)} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[13px] text-fg">{member.username}</span>
                    <span className="block truncate text-[11px] text-subtle">{member.rank.name}</span>
                  </span>
                  <span className="mono-meta shrink-0">{member.xp.toLocaleString()} XP</span>
                </Link>
              ))}
              {topMembers.length === 0 && (
                <p className="py-4 text-xs text-subtle">No members yet.</p>
              )}
            </div>
          </section>

          <section className="rounded-xl border border-line p-4">
            <p className="flex items-center gap-2 text-[12px] font-medium text-fg">
              <ClockIcon size={14} className="text-muted" /> Ephemeral by design
            </p>
            <p className="mt-2 text-[11px] leading-relaxed text-subtle">
              Public room messages clear after three hours. The Vault clears after
              fourteen minutes and burns its voice notes when anyone leaves. The
              forum is the permanent record.
            </p>
          </section>
        </aside>
      </div>

      {/* ---------------- Founding members ---------------- */}
      <section className="border-y border-line bg-panel/40">
        <div className="page-shell py-12">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="eyebrow">Founding members</p>
              <h2 className="display-title mt-2 text-2xl text-fg sm:text-3xl">
                The people who were here first.
              </h2>
              <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted">
                A permanent badge, a seat number, and a vote in the direction of
                the community. No payment, no tier above anyone else.
              </p>
            </div>
            {seats.open && (
              <Link href="/register" className={buttonClass("secondary", "sm")}>
                Claim seat #{seats.taken + 1} <ArrowRightIcon size={13} />
              </Link>
            )}
          </div>

          <div className="mt-7 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-5">
            {Array.from({ length: seats.max }, (_, index) => {
              const member = founders[index];
              if (member) {
                return (
                  <Link
                    key={`member-${member.id}`}
                    href={`/players/${encodeURIComponent(member.username)}`}
                    className="group rounded-lg border border-line bg-ink/40 p-3.5 transition-colors hover:border-line-strong"
                  >
                    <div className="flex items-center justify-between">
                      <span className="mono-meta">Seat {String(index + 1).padStart(2, "0")}</span>
                      <FounderChip size="xs" />
                    </div>
                    <div className="mt-3 flex items-center gap-2.5">
                      <Avatar name={member.username} size={30} dev={member.isDev} avatarUrl={avatarUrlFor(member)} />
                      <div className="min-w-0">
                        <p className="truncate text-[13px] font-medium text-fg">
                          {member.username}
                        </p>
                        <p className="truncate text-[11px] text-subtle">
                          {getRank(member.xp).name} · {member.xp.toLocaleString()} XP
                        </p>
                      </div>
                    </div>
                  </Link>
                );
              }
              return (
                <Link
                  key={`open-${index}`}
                  href={seats.open ? "/register" : "/register#waitlist"}
                  className="flex min-h-[88px] flex-col justify-between rounded-lg border border-dashed border-line p-3.5 transition-colors hover:border-line-strong"
                >
                  <span className="mono-meta">Seat {String(index + 1).padStart(2, "0")}</span>
                  <span className="flex items-center justify-between text-[12px] text-muted">
                    Open
                    <ArrowRightIcon size={13} className="text-subtle" />
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* ---------------- Principles ---------------- */}
      <section className="page-shell py-12">
        <div className="grid gap-8 sm:grid-cols-3">
          {[
            {
              Icon: ChatIcon,
              title: "Conversation, not noise",
              body: "No algorithmic rage bait, no invented popularity. Posts are written by people you can open a profile and reply to.",
            },
            {
              Icon: ActivityIcon,
              title: "Earned, never bought",
              body: "Reputation comes from posting, replying and being appreciated by others. There is no paid tier and no shortcut.",
            },
            {
              Icon: LockIcon,
              title: "Private where it matters",
              body: "Rooms self-destruct, the Vault is passcode-sealed, and blocks remove both people from each other's view.",
            },
          ].map(({ Icon, title, body }) => (
            <div key={title} className="flex gap-3">
              <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-line text-muted">
                <Icon size={15} />
              </span>
              <div>
                <h3 className="text-sm font-medium text-fg">{title}</h3>
                <p className="mt-1.5 text-[13px] leading-relaxed text-muted">{body}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
