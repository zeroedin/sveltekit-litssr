<script lang="ts">
  let { data } = $props();

  let selected = $state<Set<string>>(new Set());

  const categories = $derived(Array.from(new Set(data.products.map((p: any) => p.category))).sort());

  const filtered = $derived(
    selected.size === 0
      ? data.products
      : data.products.filter((p: any) => selected.has(p.category)),
  );

  function toggleCategory(category: string) {
    const next = new Set(selected);
    if (next.has(category)) next.delete(category);
    else next.add(category);
    selected = next;
  }
</script>

<div class="page-grid">
  <div class="page-header">
    <h1 style="display: flex; align-items: center; gap: 12px; line-height: 0">
      Products <rh-badge number={filtered.length} />
    </h1>
  </div>

  <div class="filter-bar">
    <rh-chip-group>
      {#each categories as cat (cat)}
        <rh-chip checked={selected.has(cat)} onchange={() => toggleCategory(cat)}>
          {cat}
        </rh-chip>
      {/each}
    </rh-chip-group>
  </div>

  <div class="product-grid">
    {#each filtered as product (product.id)}
      <rh-card>
        <h3 slot="header">{product.name}</h3>
        <div style="display: flex; flex-direction: column; gap: 12px">
          <p>{product.description}</p>
          <div style="display: flex; gap: 8px; flex-wrap: wrap">
            <rh-tag>{product.category}</rh-tag>
            {#if !product.inStock}
              <rh-tag color="red">Out of Stock</rh-tag>
            {/if}
          </div>
          <strong style="font-size: 1.25rem">
            {product.price === 0 ? 'Free' : `$${product.price.toLocaleString()}`}
          </strong>
        </div>
        <div slot="footer" style="display: flex; gap: 8px">
          <rh-cta variant="primary" href={`/products/${product.id}`}>View Details</rh-cta>
        </div>
      </rh-card>
    {/each}
  </div>

  {#if filtered.length === 0}
    <p
      style="text-align: center; padding: 48px 0; color: var(--rh-color-text-secondary, #666)"
    >
      No products found matching the selected filters.
    </p>
  {/if}
</div>
