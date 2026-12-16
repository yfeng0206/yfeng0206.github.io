---
title: "Presenting our retinal OCT work at NeurIPS 2026"
deck: "If a model learns by predicting hidden parts of an eye scan, which parts should we hide? A few notes from the poster session in Sydney."
description: "Photos and notes from presenting our retinal OCT poster at the NeurIPS 2026 GenAI for Health workshop in Sydney, with the paper and an I-JEPA inference demo."
date: 2026-12-12 18:00:00 +1100
section: blog
local_date: "12 December 2026"
categories: [conference]
teaser: /assets/images/neurips-2026/oct-poster.jpg
image: /assets/images/neurips-2026/oct-poster.jpg
---

I spent part of my week at NeurIPS in Sydney talking to people about the empty space in eye scans. On 12 December, I presented our poster, [*Where to Predict in Retinal OCT? Anatomy-Guided Target Selection for I-JEPA*](https://openreview.net/forum?id=niWjFtDTPA), at the [GenAI for Health workshop](https://aihealth.ischool.utexas.edu/GenAI4HealthNeurips2026/).

<figure>
  <img src="/assets/images/neurips-2026/oct-poster.jpg" width="1600" height="1403" alt="Gary Feng explaining the target selection experiments on his retinal OCT poster to a workshop attendee.">
  <figcaption>Explaining how we chose which regions of the scan to hide, ICC Sydney.</figcaption>
</figure>

The easiest way to explain the project is to point to the scan in the top left of the poster. See that thin, bright band? That's the retina. Now imagine covering a few rectangles at random. How many would land mostly in the dark space around it?

That matters because of how I-JEPA learns. We hide parts of a scan and ask the model to predict a representation of what's missing from the surrounding context. By choosing where to put those rectangles, we get to choose what the model practises predicting.

We used the brightness of the scan to estimate where the retina was and put ordinary rectangles there. In our original runs, that gave us the best result when we froze the model and trained a linear classifier to detect glaucoma. Following the exact shape of the tissue didn't consistently help.

<figure class="conference-portrait">
  <img src="/assets/images/neurips-2026/poster-discussion.jpg" width="832" height="1023" loading="lazy" alt="Gary discussing an OCT scan with an attendee beside the workshop poster boards.">
  <figcaption>Discussing the different masking strategies with a workshop attendee.</figcaption>
</figure>

There's a wrinkle in that comparison. Imagine two people trying to guess the missing word in a sentence. One gets to see the whole paragraph. The other gets three words. Even if they’re guessing the same word, you’ve given them very different problems.

The same thing happens with a scan. Moving the mask can change how much of the surrounding tissue the model gets to see. To understand the result, we had to look at both what we hid and what we left visible.

I've put the [results and experiment notes](/research/ijepa-3d-oct/) together with the [paper](https://arxiv.org/abs/2611.17586) and [code](https://github.com/yfeng0206/I-JEPA_3D_OCT). For a walkthrough of the model, here's my video, [*I-JEPA Overview and OCT Inference*](https://www.youtube.com/watch?v=wsn-pkinox8).
