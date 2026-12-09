<script lang="ts">
  let { data } = $props();
  const product = data.product;

  const wordCount = $derived(
    product.description.split(/\s+/).length +
      product.features.join(' ').split(/\s+/).length +
      Object.entries(product.specs).flat().join(' ').split(/\s+/).length,
  );

  const steps = $derived([
    {
      title: 'Request access',
      body: `Sign up for a Red Hat account and activate your subscription or developer license for ${product.name}.`,
    },
    {
      title: 'Download and install',
      body: 'Download the latest release from the Customer Portal and follow the installation guide for your target environment.',
    },
    {
      title: 'Configure and connect',
      body: 'Register with Red Hat Insights for proactive analytics, enable content repositories, and apply initial security policies.',
    },
    {
      title: 'Deploy your workloads',
      body: 'Start deploying applications and services. Refer to the product documentation for best practices and architecture guidance.',
    },
  ]);
</script>

<div class="page-grid">
  <rh-breadcrumb>
    <ol>
      <li><a href="/">Dashboard</a></li>
      <li><a href="/products">Products</a></li>
      <li><a href={`/products/${product.id}`} aria-current="page">{product.name}</a></li>
    </ol>
  </rh-breadcrumb>

  <div class="page-header">
    <div>
      <h1>{product.name}</h1>
      <div
        style="display: flex; gap: 8px; margin-top: 8px; flex-wrap: wrap; align-items: center"
      >
        <rh-tag>{product.category}</rh-tag>
        {#each product.features.slice(0, 3) as f (f)}
          <rh-tag variant="outline">{f}</rh-tag>
        {/each}
        <rh-readtime word-count={wordCount} />
      </div>
    </div>
  </div>

  <div class="detail-layout">
    <div>
      <p style="font-size: 1.1rem; line-height: 1.6; margin-bottom: 24px">
        {product.description}
      </p>

      <h2 id="details" style="margin-bottom: 16px">Product Details</h2>
      <rh-tabs>
        <rh-tab slot="tab">Specifications</rh-tab>
        <rh-tab-panel>
          <rh-surface>
            <div
              id="specs"
              style="display: grid; grid-template-columns: auto 1fr; gap: 8px 16px; padding: 16px 0"
            >
              {#each Object.entries(product.specs) as [key, value] (key)}
                <div style="display: contents">
                  <rh-tooltip content={`Technical detail: ${key}`}>
                    <strong>{key}</strong>
                  </rh-tooltip>
                  <span>{value}</span>
                </div>
              {/each}
            </div>
          </rh-surface>
        </rh-tab-panel>

        <rh-tab slot="tab">Reviews ({product.reviews.length})</rh-tab>
        <rh-tab-panel>
          <div
            id="reviews"
            style="display: flex; flex-direction: column; gap: 16px; padding: 16px 0"
          >
            {#each product.reviews as review, i (i)}
              <rh-card>
                <div style="display: flex; align-items: center; gap: 12px">
                  <rh-avatar plain name={review.author} />
                  <div>
                    <strong>{review.author}</strong>
                    <br />
                    <rh-timestamp date={review.date} date-format="long" />
                  </div>
                  <span style="margin-left: auto">
                    {'★'.repeat(review.rating)}{'☆'.repeat(5 - review.rating)}
                  </span>
                </div>
                <p style="margin-top: 8px">{review.comment}</p>
              </rh-card>
            {/each}
          </div>
        </rh-tab-panel>

        <rh-tab slot="tab">Testimonials</rh-tab>
        <rh-tab-panel>
          <div
            id="testimonials"
            style="display: flex; flex-direction: column; gap: 16px; padding: 16px 0"
          >
            {#each product.reviews as review, i (i)}
              <rh-blockquote>
                {review.comment}
                <span slot="author">{review.author}</span>
              </rh-blockquote>
            {/each}
          </div>
        </rh-tab-panel>

        <rh-tab slot="tab">Features</rh-tab>
        <rh-tab-panel>
          <ul
            id="features"
            style="padding: 16px 0 16px 24px; display: flex; flex-direction: column; gap: 8px"
          >
            {#each product.features as f (f)}
              <li>
                <rh-icon
                  set="ui"
                  icon="check-circle"
                  style="margin-right: 8px; color: var(--rh-color-status-success)"
                />
                {f}
              </li>
            {/each}
          </ul>
        </rh-tab-panel>
      </rh-tabs>

      {#if product.faq.length > 0}
        <div style="margin-top: 32px">
          <h2 id="faq" style="margin-bottom: 16px">Frequently Asked Questions</h2>
          <rh-accordion>
            {#each product.faq as item, i (i)}
              <rh-accordion-header>
                <h3>{item.question}</h3>
              </rh-accordion-header>
              <rh-accordion-panel>
                <p>{item.answer}</p>
              </rh-accordion-panel>
            {/each}
          </rh-accordion>
        </div>
      {/if}

      <div style="margin-top: 32px">
        <h2 id="getting-started" style="margin-bottom: 16px">Getting Started</h2>
        <rh-card>
          <div style="display: flex; flex-direction: column; gap: 24px">
            {#each steps as step, i (i)}
              <div style="display: flex; gap: 16px; align-items: flex-start">
                <span
                  style="background: var(--rh-color-interactive-primary-default, #06c); color: #fff; border-radius: 50%; width: 32px; height: 32px; display: flex; align-items: center; justify-content: center; flex-shrink: 0; font-weight: 700"
                >{i + 1}</span>
                <div>
                  <strong>{step.title}</strong>
                  <p style="color: var(--rh-color-text-secondary, #666); margin-top: 4px">
                    {step.body}
                  </p>
                </div>
              </div>
            {/each}
          </div>
        </rh-card>
        <div style="margin-top: 16px; display: flex; gap: 12px">
          <rh-cta variant="primary" href="#">View Documentation</rh-cta>
          <rh-cta variant="secondary" href="#">Contact Sales</rh-cta>
        </div>
      </div>
    </div>

    <div class="sidebar-stack">
      <rh-card>
        <h3 slot="header">Pricing</h3>
        <div style="display: flex; flex-direction: column; gap: 16px">
          <span style="font-size: 2rem; font-weight: 700">
            {product.price === 0 ? 'Free' : `$${product.price.toLocaleString()}`}
          </span>
          <span
            style:color={product.inStock
              ? 'var(--rh-color-green-500, green)'
              : 'var(--rh-color-red-500, red)'}
          >
            {product.inStock
              ? `In stock (${product.stockCount.toLocaleString()} available)`
              : 'Out of stock'}
          </span>
          <rh-button-group>
            {#if product.inStock}
              <rh-cta variant="primary" href="#">Add to Cart</rh-cta>
            {/if}
            <rh-cta variant="secondary" href="#">Request Demo</rh-cta>
          </rh-button-group>
        </div>
      </rh-card>

      <rh-card>
        <h3 id="jump-links-title" slot="header">On This Page</h3>
        <rh-jump-links aria-labelledby="jump-links-title">
          <rh-jump-link href="#details">Product Details</rh-jump-link>
          <rh-jump-link href="#faq">FAQ</rh-jump-link>
          <rh-jump-link href="#getting-started">Getting Started</rh-jump-link>
        </rh-jump-links>
      </rh-card>

      <rh-card>
        <h3 slot="header">Quality Rating</h3>
        <div style="display: flex; flex-direction: column; align-items: center; gap: 8px; padding: 16px 0">
          <rh-health-index grade={product.rating} size="lg" />
          <span>Overall product health</span>
        </div>
      </rh-card>
    </div>
  </div>
</div>
