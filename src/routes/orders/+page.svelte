<script lang="ts">
  import { onMount } from 'svelte';
  import { page } from '$app/state';
  import type { Order } from '#lib/types';

  let { data } = $props();

  const PAGE_SIZE = 15;

  let showAlert = $state(false);

  const statusColor: Record<Order['status'], string> = {
    pending: 'yellow',
    processing: 'blue',
    shipped: 'orange',
    delivered: 'green',
  };

  const totalPages = $derived(Math.ceil(data.orders.length / PAGE_SIZE));
  const currentPage = $derived(
    Math.max(
      1,
      Math.min(totalPages, Number(page.url.searchParams.get('page')) || 1),
    ),
  );
  const paginatedOrders = $derived(
    data.orders.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE),
  );

  function byStatus(status: Order['status']) {
    return data.orders.filter((o: Order) => o.status === status).length;
  }

  const totalRevenue = $derived(
    data.orders.reduce((sum: number, o: Order) => sum + o.total, 0),
  );

  function pageOrdinal(p: number) {
    if (p === currentPage - 1) return 'previous';
    if (p === currentPage) return 'current';
    if (p === currentPage + 1) return 'next';
    return undefined;
  }

  function onSelect(event: Event) {
    const menu = (event.target as HTMLElement)?.closest?.('rh-menu-dropdown');
    if (!menu?.getAttribute('data-order-id')) return;
    const orderId = menu.getAttribute('data-order-id')!;
    queueMicrotask(() => {
      const selected = menu.querySelector('rh-menu-item[tabindex="0"]');
      if (selected?.getAttribute('data-value') === 'view') {
        const dialog = document.getElementById(`dialog-${orderId}`) as
          | (HTMLElement & { showModal?: () => void })
          | null;
        dialog?.showModal?.();
      }
    });
  }

  onMount(() => {
    document.addEventListener('select', onSelect, true);
    return () => document.removeEventListener('select', onSelect, true);
  });
</script>

<div class="page-grid">
  <div class="page-header">
    <h1>Orders</h1>
    <rh-button variant="secondary" onclick={() => (showAlert = true)}>Export Report</rh-button>
  </div>

  {#if showAlert}
    <rh-alert variant="inline" state="success" dismissable onclose={() => (showAlert = false)}>
      <h4 slot="header">Export initiated</h4>
      <p>Your order report is being generated and will be emailed to you shortly.</p>
    </rh-alert>
  {/if}

  <div class="stats-row">
    <rh-card>
      <rh-stat>
        <span slot="title">Total</span>
        <span slot="statistic">{data.orders.length}</span>
      </rh-stat>
    </rh-card>
    <rh-card>
      <rh-stat>
        <span slot="title">Pending</span>
        <span slot="statistic">{byStatus('pending')}</span>
      </rh-stat>
    </rh-card>
    <rh-card>
      <rh-stat>
        <span slot="title">Shipped</span>
        <span slot="statistic">{byStatus('shipped')}</span>
      </rh-stat>
    </rh-card>
    <rh-card>
      <rh-stat>
        <span slot="title">Revenue</span>
        <span slot="statistic">${totalRevenue.toLocaleString()}</span>
      </rh-stat>
    </rh-card>
  </div>

  <rh-table>
    <table>
      <thead>
        <tr>
          <th scope="col" data-label="Order ID">Order ID</th>
          <th scope="col" data-label="Customer">Customer</th>
          <th scope="col" data-label="Product">Product</th>
          <th scope="col" data-label="Date">Date</th>
          <th scope="col" data-label="Status">Status</th>
          <th scope="col" data-label="Total">Total</th>
          <th scope="col" data-label="Actions">Actions</th>
        </tr>
      </thead>
      <tbody>
        {#each paginatedOrders as order (order.id)}
          <tr>
            <td data-label="Order ID"><strong>{order.id}</strong></td>
            <td data-label="Customer">{order.customerName}</td>
            <td data-label="Product">{order.productName}</td>
            <td data-label="Date">
              <rh-timestamp date={order.date} date-format="medium" />
            </td>
            <td data-label="Status">
              <rh-tag color={statusColor[order.status]}>{order.status}</rh-tag>
            </td>
            <td data-label="Total">
              {order.total === 0 ? 'Free' : `$${order.total.toLocaleString()}`}
            </td>
            <td data-label="Actions">
              <rh-menu-dropdown
                accessible-label={`Actions for ${order.id}`}
                layout="compact"
                data-order-id={order.id}
              >
                <span slot="toggle-label">Actions</span>
                <rh-menu>
                  <rh-menu-item data-value="view">View Details</rh-menu-item>
                  <rh-menu-item data-value="export">Export</rh-menu-item>
                  <rh-menu-item data-value="cancel" disabled={order.status === 'delivered'}>
                    Cancel
                  </rh-menu-item>
                </rh-menu>
              </rh-menu-dropdown>
            </td>
          </tr>
        {/each}
      </tbody>
    </table>
  </rh-table>

  <rh-pagination>
    <ol>
      {#each Array.from({ length: totalPages }, (_, i) => i + 1) as p (p)}
        <li data-page={pageOrdinal(p)}>
          <a href={`?page=${p}`} aria-current={p === currentPage ? 'page' : undefined}>{p}</a>
        </li>
      {/each}
    </ol>
  </rh-pagination>

  {#each paginatedOrders as order (order.id)}
    <rh-dialog id={`dialog-${order.id}`} variant="medium" style="display: contents">
      <h2 slot="header">Order {order.id}</h2>
      <div style="display: flex; flex-direction: column; gap: 16px">
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px">
          <div>
            <strong>Customer</strong>
            <p>{order.customerName}</p>
          </div>
          <div>
            <strong>Product</strong>
            <p>{order.productName}</p>
          </div>
          <div>
            <strong>Date</strong>
            <p><rh-timestamp date={order.date} date-format="long" /></p>
          </div>
          <div>
            <strong>Total</strong>
            <p>{order.total === 0 ? 'Free' : `$${order.total.toLocaleString()}`}</p>
          </div>
        </div>

        <h3>Fulfillment Progress</h3>
        <rh-progress-stepper>
          {#each order.fulfillmentSteps as step, i (i)}
            <rh-progress-step
              state={step.status === 'done'
                ? 'complete'
                : step.status === 'active'
                  ? 'active'
                  : 'inactive'}
            >
              {step.label}
              {#if step.date}
                <span slot="description">
                  <rh-timestamp date={step.date} date-format="medium" />
                </span>
              {/if}
            </rh-progress-step>
          {/each}
        </rh-progress-stepper>
      </div>
    </rh-dialog>
  {/each}
</div>
