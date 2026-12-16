---
layout: oct
title: "Where to predict in retinal OCT?"
description: "Compare five ways to choose prediction targets in retinal OCT scans. Explore the I-JEPA study, FairVision results and NeurIPS 2026 workshop presentation."
deck: "How do we teach I-JEPA where to look in an OCT scan?"
summary: "We used image brightness to help a model focus on retinal tissue."
period: "2026"
status: "Published"
teaser: /assets/images/sel-oct-jepa.jpg
image: /assets/images/sel-oct-jepa.jpg
order: 1
featured: true
redirect_from:
  - /portfolio/ijepa-3d-oct/
paper: https://arxiv.org/abs/2611.17586
workshop: https://openreview.net/forum?id=niWjFtDTPA
code: https://github.com/yfeng0206/I-JEPA_3D_OCT
video: https://www.youtube.com/watch?v=wsn-pkinox8
---

## Earlier mask-shape experiments

In August 2026 I wanted to know whether the outline of a target mattered. We used the same MIRAGE segmentation model in two ways. In one run, it told us where to put rectangles. In the other, we let the targets follow the tissue itself.

At epoch 30, the tissue-shaped targets reached **0.8582** test AUC and the rectangles reached **0.8528**, averaged over five probe seeds. Those seeds varied the classifier on each fixed encoder. We had only one early training run per strategy, and the checkpoint history of the first tissue-shaped run is incomplete.

The bigger surprise came when I counted the patches we actually hid. Here are the averages from a check of 1,000 slices after the training code assembled each batch.

| Target policy | Tissue hidden | Background hidden | Total hidden |
|:---|---:|---:|---:|
| Uniform rectangles | 24.7 | 89.4 | 114.1 |
| Guided rectangles | 36.2 | 81.3 | 117.5 |
| Tissue-shaped targets | 39.3 | 15.0 | 54.3 |

The guided rectangles hid about as much tissue as the irregular targets but **5.4 times as much background**. Changing shape also changed how much of the image the encoder could see. My earlier claim that the tissue-shaped targets provided 4.3 times as much retinal context per prediction counted background patches. I retract that estimate.

### Matching the number of hidden patches

In a separate one-epoch check, we shrank the random rectangles until the two policies hid roughly the same number of patches and left a similar amount of context. We used the model’s estimate of retinal tissue to check where those patches landed.

| Policy | Hidden patches | Visible patches | Targets on estimated tissue |
|:---|---:|---:|---:|
| Random | 116.8 | 112.2 | 34.9% |
| Smaller random rectangles | 57.4 | 167.8 | 32.7% |
| Tissue-shaped targets | 58.6 | 169.6 | 98.3% |

![Comparison of random, area-matched random and tissue-shaped target placements](/assets/images/ijepa-masking-arms.png)

That answered the placement question. It still took a separate glaucoma evaluation to find out what the encoder had learned.

### Two metrics that misled me

**Prediction loss.** The smaller random rectangles had the lowest validation loss (0.0041), while the tissue-shaped targets had the highest (0.0445). Background patches can be easy to predict. Comparing losses across these tasks rewarded the model with the easier question.

**Representation diversity.** In this check, tissue covered only 17.6% of the grid. Almost every pair of patches included background. The diversity score rose from 0.6727 to 0.9521 when we switched from ordinary rectangles to tissue-shaped targets. Simply shrinking the random rectangles already brought it to 0.9404. Most of the difference tracked the amount we hid.

## Frozen and fine-tuned results

For the paper we kept the encoder frozen. In a separate experiment we allowed the glaucoma labels to update the encoder as well. That second setup produced the **0.8947** result in my earlier writeup. Both setups used the same 3,000 test volumes.

| Encoder | Pooling | Random | CENTROID | Difference |
|:---|:---|---:|---:|---:|
| Frozen | Mean | 0.8746 | 0.8855 | +0.0109 |
| Fine-tuned | Mean | 0.8868 | **0.8947** | +0.0079 |
| Fine-tuned | Cross-attention | 0.8872 | 0.8937 | +0.0065 |
| Fine-tuned | Attentive probe | 0.8878 | 0.8901 | +0.0023 |

Each row compares the same pooling method. The early analysis used 2,000 paired bootstrap resamples of test volumes. The smallest difference, with the attentive probe, had a p-value of 0.26. These tests describe uncertainty from the test cases for the fitted models.

### How we combined slices

For the random-placement baseline, a frozen encoder with cross-attention pooling scored 0.8791, compared with 0.8746 for mean pooling and 0.8706 for the attentive probe. Once we fine-tuned the encoder, the three results were within 0.001 AUC of one another. Mean pooling needed only a linear head with about 2,300 parameters.

![Frozen and fine-tuned probe results for the random-placement encoder at epoch 100](/assets/images/ijepa-probe-ranking.png)

We also covered up groups of slices to see how much the prediction changed. The mean-pooling and cross-attention curves were closely correlated (r = 0.94). Two apparent peaks came from the way left and right eyes were stored in opposite directions. The [occlusion analysis](https://github.com/yfeng0206/I-JEPA_3D_OCT/blob/main/docs/experiments/interpretability.md) explains how we checked this.

### Reproducing the runs

We trained a ViT-B/16 on 256 x 256 slices with an effective batch of 512 across four T4 GPUs. The peak learning rate was 0.00025. For fine-tuning we used a base rate of 0.0002 with layer-wise decay of 0.5.

The [checkpoints on Hugging Face](https://huggingface.co/yfeng0206/ijepa-3d-oct-checkpoints) are available by request. For the epoch-100 comparison, load `target_encoder` from the `ep100` training state in `random-posfix-100ep/` or `oracle-anatomical-100ep/`. Choosing the lowest pretraining loss would have selected epoch 1 for the random run.

[Architecture](https://github.com/yfeng0206/I-JEPA_3D_OCT/tree/main/docs/architecture) · [Masking experiments](https://github.com/yfeng0206/I-JEPA_3D_OCT/tree/main/docs/experiments/masking) · [Probe comparisons](https://github.com/yfeng0206/I-JEPA_3D_OCT/blob/main/docs/experiments/frozen/ablation_analysis.md) · [Research log](https://github.com/yfeng0206/I-JEPA_3D_OCT/blob/main/docs/research_log.md)
