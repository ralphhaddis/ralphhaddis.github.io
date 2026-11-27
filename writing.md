---
layout: default
title: Writing
permalink: /writing/
use_rail: true
---
<section aria-labelledby="writing-heading">
  <h2 id="writing-heading" class="section-kicker">Writing</h2>
  <p class="intro-body">Occasional essays, technical notes, and project write-ups.</p>

  {% if site.posts.size > 0 %}
  <ul class="post-list">
    {% for post in site.posts %}
    <li class="post-item">
      <a class="post-link" href="{{ post.url | relative_url }}">
        <span class="post-item-title">{{ post.title }}</span>
        <time class="post-item-date" datetime="{{ post.date | date_to_xmlschema }}">
          {{ post.date | date: "%b %Y" }}
        </time>
        {% if post.summary %}
        <p class="post-item-deck">{{ post.summary }}</p>
        {% endif %}
      </a>
    </li>
    {% endfor %}
  </ul>
  {% else %}
  <p class="site-bio">Notes and essays coming soon.</p>
  {% endif %}
</section>
