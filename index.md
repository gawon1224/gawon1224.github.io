---
layout: homepage
---

## About Me
I am a 2nd year M.S. student in the [Computer Vision Lab at POSTECH](https://cvlab.postech.ac.kr/), advised by Prof. [Suha Kwak](https://suhakwak.github.io/). I work on trustworthy world models and world action models for embodied agents, with a recent focus on decision-time planning. I also build real-robot systems on Franka Research 3 and AgileX PiPER arms, from ROS-based teleoperation and data collection to policy deployment.

<!-- 여기에 본인 소개를 자유롭게 채워 넣으세요. 이전 인턴 경험, 학부, 관심 주제 등 -->

## Research Direction

**Embodied agents that can be trusted at decision time:**

<div class="rd-flow" aria-label="Research directions: representation underlies a loop between verification and self-improvement">
  <div class="rd-row">
    <div class="rd-card">
      <h3>Representation</h3>
      <p>What should an agent represent so that its predictions are interpretable enough to verify?</p>
      <span class="rd-rel">→ <a href="https://kdwonn.github.io/CompACT/">Planning in 8 tokens</a></span>
    </div>
    <div class="rd-link" aria-hidden="true"><svg width="26" height="12" viewBox="0 0 26 12"><path class="rd-track rd-dashed" d="M1 6H21"/><path class="rd-head" d="M20 3l4 3-4 3z"/><path class="rd-pulse" pathLength="100" d="M1 6H23"/></svg></div>
    <div class="rd-card">
      <h3>Verification</h3>
      <p>How can an agent know which predictions to trust before it acts?</p>
      <span class="rd-rel">→ <a href="https://gawon1224.github.io/ACID/">ACID</a></span>
    </div>
    <div class="rd-link" aria-hidden="true"><svg width="26" height="12" viewBox="0 0 26 12"><path class="rd-track" d="M1 6H21"/><path class="rd-head" d="M20 3l4 3-4 3z"/><path class="rd-pulse" pathLength="100" d="M1 6H23"/></svg></div>
    <div class="rd-card">
      <h3>Self-improvement</h3>
      <p>How can an agent improve itself where its predictions cannot be trusted?</p>
      <span class="rd-rel">→ ongoing work</span>
    </div>
  </div>
  <div class="rd-back" aria-hidden="true">
    <svg viewBox="0 0 100 40" preserveAspectRatio="none">
      <path class="rd-track" vector-effect="non-scaling-stroke" d="M100 0V26Q100 34 92 34H8Q0 34 0 26V2"/>
      <path class="rd-pulse" vector-effect="non-scaling-stroke" pathLength="100" d="M100 0V26Q100 34 92 34H8Q0 34 0 26V2"/>
    </svg>
    <i class="rd-tip"></i>
    <span>↺ loop</span>
  </div>
</div>

{% include_relative _includes/publications.md %}

## News

<ul class="news">
  <li><time datetime="2026-12">2026.12</time><span>Our paper on end-to-end generative world models (<i>Denoising Predictive Coding</i>) is released on <b>arXiv</b></span></li>
  <li><time datetime="2026-07">2026.07</time><span>Our paper on action consistency via inverse dynamics for planning with world models (<i>ACID</i>) is released on <b>arXiv</b></span></li>
  <li><time datetime="2026-02">2026.02</time><span>Our paper on a compact discrete tokenizer for planning with latent world models (<i>Planning in 8 tokens</i>) is accepted to <b>CVPR 2026</b></span></li>
  <li><time datetime="2025-09">2025.09</time><span>Our paper on compact world-model tokenization for robot planning (<i>Planning in 16 tokens</i>) is accepted to <b>CoRLW 2025</b> (Learning to Simulate Robot Worlds)</span></li>
  <li><time datetime="2025-02">2025.02</time><span>Started my master's degree in Computer Science and Engineering at POSTECH Computer Vision Lab</span></li>
  <li><time datetime="2025-02">2025.02</time><span>Our paper on visual classification with comparative descriptors is accepted to <b>WACV 2025</b></span></li>
</ul>

{% include_relative _includes/services.md %}
