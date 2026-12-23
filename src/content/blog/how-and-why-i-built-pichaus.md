---
title: How and Why I Built PicHaus
date: 2026-12-23
summary: PicHaus started as a one-night passion project because my photo library was a mess. Two rewrites later, it is a full delivery platform for photographers.
tags: [pichaus, dev, photography]
published: true
---

PicHaus started as a passion project.

I was already self-hosting my photos with great projects like [Immich](https://immich.app/), and I still love it. But Immich was never built for professional work, and that started to show.

My work photos kept getting mixed in with my personal backups. On top of that, my uni used it as a place to dump event photos, which kept messing up my personal library. Immich is a backup tool. I was using it as a delivery tool, and it wasn't designed for that.

So I thought of a better solution.

## Version one: built in a night

Instead of forking Immich, I built PicHaus from scratch.

I wrote the first version with NuxtJS on the night of an event so it would be ready the next day. The first prototype took about 10 hours, and it was basically unusable. But it worked well enough to prove the idea.

After that, I kept tuning it into what I actually wanted: a proper photo delivery platform.

It kept getting updates, so I open sourced it. Someone forked it and renamed it to "GoonCave" 🤣🤣😭. I'm still not over that one.

## Where it fell short

To be honest, version one failed hard at the thing it was designed for. It was supposed to work for teams, but it never got any real team features.

The closest it got was OAuth, which I added so my friends could log in with their uni credentials.

Later it got an "AI" face scan update, after I realized I could reuse the Immich machine learning container I was already running.

And Immich? It never went anywhere. It was built for personal backup, and that's still what I use it for.

## Deciding to rewrite

Then a friend told me they liked PicHaus and wanted to use it for real work.

So I started researching what's out there. Other services charge ridiculous prices. I also already had a list of things I wanted to add to PicHaus, so I made a decision:

**PicHaus was going to be rewritten.**

## Astro, ElysiaJS, and changing course

I started with Astro and ElysiaJS.

ElysiaJS for the obvious reasons: the performance, and the "weeb" part of it.

Astro was also for performance. In the original version, chat apps didn't render previews for shared links properly, so this time I wanted the public pages fully server-side rendered.

Then I ran into a problem: the app felt terrible to use. I quickly realized that making Astro behave like a React or Vue app was going to be painful.

So I cut my losses and moved the app to [TanStack Start](https://tanstack.com/start), the same framework this site is built on. I knew it worked well, and I was already familiar with React, so it was an easy decision.

The public pages stayed on Astro, because that part worked.

## Not reinventing the wheel

Some pieces come from Immich, like the ML server and the WASM justified-layout library. There's no reason to reinvent something that already exists and works great.

For storage, I picked S3-compatible storage. It's easy, widely used, and you can self-host it with things like [RustFS](https://rustfs.com/).

## The features I actually wanted

The rewrite also gave me space to build the features I'd been wanting.

### Encrypted albums

Around the same time, there was some drama in Thailand. Cosplayers were storing their risky cosplay photos on general cloud storage and getting their accounts suspended.

So I built encrypted albums. They are true end-to-end encryption: the user holds the key, and only someone with the key file or passphrase can decrypt the album.

### And a lot more

More features kept getting added:

- A personal showcase page
- Person (face) grouping
- Extensible theme styling for shared links
- A built-in culling platform
- A fully custom FTP-to-API adapter, so cameras with FTP can send photos straight into PicHaus
- And much more

## PicHaus Connect

Then there's **PicHaus Connect**, my endgame answer to tethering.

As of 2026, it's not available to download yet.

I built Connect for people who don't have expensive cameras. It comes with every PicHaus subscription, including the free plan. It handles real-time uploads, developing, preset application, near-real-time skin smoothing, and more.

### Cosmode and magic albums

Connect also has features for cosplay shoots.

**Cosmode** is built around "magic albums". These albums can change form and get extra features added through Connect. They're considered unstable for now, so you can only create them in Connect.

Cosmode can store cosplayers' contact information. It also links to the event scheduling system, so you can accept appointments, shoot, develop, and deliver photos in one app with one subscription.

## An API you can actually build on

None of the photographer-focused platforms out there have a usable API.

The original PicHaus already had an API, and it was pretty well built. It supported everything I needed.

In the new version, I expanded it even further, with more control and proper permissions. It's complete enough that you could write your own Connect replacement, build a photo booth service on top of PicHaus, or make custom hardware that talks to PicHaus directly.

## My rule for PicHaus: more for less

You're paying for it, so you should get something worth the money.

That's why PicHaus is built so that limits are shared. You can share your subscription with a team you own. If you want to get your money's worth by "team sharing", go for it. I won't be against it. If you pay for 16 GB, you get to use all 16 GB, however you split it.

Version one never got real team features. This time, teams are built this way on purpose.

### The legendary workspace switcher

And of course, the legendary workspace switcher.

Switch between teams and work however you like. Teams are isolated from each other, so you aren't limited. Got 10 people? You don't have to share one account between all 10. Just invite each of your team members.

## What's next

A lot more is coming. I add something to my backlog almost every day.

PicHaus started as a fun project and a way to flex that I could build it. It has grown far beyond that, and I'm happy with how it turned out.

If you're looking for a home for your work and photo delivery, give [PicHaus](https://pic.haus/) a try. I promise it won't disappoint.

Whether you like PicHaus or not, my [inbox](mailto:chokunplayz@ckl.moe) is always open for suggestions.
