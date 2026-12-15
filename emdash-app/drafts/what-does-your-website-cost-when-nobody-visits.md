---
title: "What does your website cost when nobody visits?"
excerpt: "A careers site gets the same 5,000 vacancies every fifteen minutes. What happens the second time the file arrives? A simple test to run before you agree a price for keeping a site up to date."
date: 2026-12-15
slug: what-does-your-website-cost-when-nobody-visits
url: https://simplethin.gs/posts/what-does-your-website-cost-when-nobody-visits
illustration: vacancy-feed-second-delivery.html
---

It’s 9.15 on Saturday morning. Nobody’s looked at your careers website since Friday afternoon and you’ve just received the details of 5,000 vacancies.

You had all 5,000 of them at 9 o’clock.

What did the last fifteen minutes cost you?

I’d be quite happy with “I don’t know” at the start of a project. I’ve managed to get all the way through building a website, putting it live and taking it back behind a password before I found out.

## How much traffic are you expecting?

It’s one of the first questions you’ll get asked when you want a price for hosting a website.

I can give you a pretty good answer for the careers site. I can tell you how many people visited last year, which day the graduate scheme opens and what happened the last time we ran a television advert.

None of that will tell you what happened at 9.15.

Let’s say the recruitment system supplies a file of all the live jobs every fifteen minutes, seven days a week. It’s the easiest option for the recruitment team. They already produce the file for somebody else.

That’s 96 deliveries a day. In a 30-day month the website gets **14.4 million job records**. We’ve still only got 5,000 jobs.

If the site deletes the previous 5,000 and puts the lot back in each time, that’s 28.8 million rows deleted or inserted in a month of steady running. You might also be updating a search index, translating the jobs or sending them off to have a summary written.

I’d quite like to know which of those things we pay for every time the file arrives.

## I made this mistake with a picture and a price

I built a marketplace called Pando Exchange. A visitor could look at a picture of an NFT and see how much it would cost to buy.

I’d allowed for getting the pictures onto the website and storing them. I’d badly underestimated what I was asking the site to do to keep the price underneath each one up to date. Seventeen collections could carry on checking prices after I’d stopped people visiting.

In a local test of the version people could download, checking the same 100 listings a second time took 610 database writes. After I changed the way I kept track of them it took five. When I replaced all 100 it took 605.

On Surf the Dream I’ve written about [where the money went and how to set a spending limit in Cloudflare](https://surfthedream.com.au/what-an-idle-nft-marketplace-cost/). In the follow-up I show [how I cut the database reads and writes](https://surfthedream.com.au/one-listing-query-for-1000-visitors/).

If you’re commissioning a site, I’d pay particular attention to the difference between five writes and 605. I could put either figure in an estimate and show you a perfectly good test to back it up.

How often do all 5,000 of your jobs change at once?

## Could you send me that file again?

I’d ask for a test file and a copy of the site where we can’t accidentally email a few thousand candidates.

Put the first file through. How long did it take for me to find a Bristol nursing job in the search results? How much work did we do to get it there?

Now send exactly the same file again.

![A test vacancy feed. At 9 am, 5,000 jobs arrive. At 9.15 the same 5,000 arrive and none has changed. At 9.30 one job closes and 4,999 stay open.](https://simplethin.gs/_emdash/api/media/file/01M9WGMX7HKY32HC0W22M7DCW3.png)

*Three deliveries in half an hour. Only one vacancy changes after the first import.*

I’d expect to pay something for collecting the file and checking it. I’d be a little surprised if we paid to translate all 5,000 job descriptions again. I’d be very surprised if I got another [new job alert](https://simplethin.gs/posts/designing-contextual-search) for the nursing job.

For the third file, ask the recruiter to close that one vacancy.

Search for it. Follow the link from yesterday’s email. Try the Apply button from a tab you’ve had open since Friday. Check tonight’s job alert.

We’ve saved a bit of money if we can leave the other 4,999 vacancies alone. We’ve got a problem if we’ve saved it by letting people spend half an hour applying for a job that closed this morning.

## What if 4,999 jobs disappear?

There’s a world of difference between the recruitment system telling me one vacancy has closed and a file transfer falling over just after the first vacancy arrives.

I’d ask the supplier how I can tell I’ve got the whole file. Can they tell me how many records to expect? Do they mark a job as closed? Could they send just the changes, and how would we catch up if we missed a delivery?

Until we’ve agreed what a missing job means, I’d be reluctant to let the importer close anything on the strength of its absence.

The other date I’d keep an eye on is the last time we received a **complete** file. We might have checked for jobs two minutes ago and still be showing people Thursday’s vacancies.

## What would you switch off?

With Pando I could let the price checks stop once the last visitor had gone away. I’d be wary of doing that on a careers site. Somebody who’s signed up for a job alert quite reasonably expects it to work without having to visit the site every day.

I’d happily wait until Monday for a new set of automatically written summaries. I’d still want to process a withdrawal straight away.

That gives us a useful way to spend the last half hour of a design review. Pick the expensive jobs we can pause. Agree how much they can spend in a day, who gets told when they reach it and how to restart them without doing a weekend’s work twice. Leave room for the things we’ve promised candidates we’ll keep doing.

Then give me three prices. An empty weekend with the same file arriving every fifteen minutes. A normal week using the changes in last week’s files. A day when we replace every job, lose a delivery and have to catch up.

When we go live I’d compare the first full day’s figures with the estimate. I’d do it again on Saturday morning.

At 9.15.
