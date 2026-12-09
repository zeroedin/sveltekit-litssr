<script lang="ts">
  import { onMount } from 'svelte';
  import type { ActivityItem } from '#lib/types';

  let { data } = $props();

  let lateActivity = $state<ActivityItem[] | null>(null);

  onMount(() => {
    const timer = setTimeout(() => {
      lateActivity = data.activity;
    }, 2000);
    return () => clearTimeout(timer);
  });

  const activityColor: Record<ActivityItem['type'], string> = {
    order: 'blue',
    product: 'green',
    user: 'purple',
    system: 'teal',
  };

  function byType(type: ActivityItem['type']) {
    return data.activity.filter((item: ActivityItem) => item.type === type).length;
  }
</script>

<div class="page-grid">
  <div class="page-header">
    <h1>Dashboard</h1>
  </div>

  <div class="dashboard-stats">
    <rh-tile compact>
      <rh-icon slot="icon" set="standard" icon="box" />
      <a slot="headline" href="/products">{data.stats.totalProducts} Products</a>
      <p>in catalog</p>
    </rh-tile>
    <rh-tile compact>
      <rh-icon slot="icon" set="standard" icon="cart" />
      <a slot="headline" href="/orders">{data.stats.ordersThisMonth} Orders</a>
      <p>this month</p>
    </rh-tile>
    <rh-tile compact>
      <rh-icon slot="icon" set="standard" icon="credit-card" />
      <a slot="headline" href="/orders">${data.stats.revenue.toLocaleString()}</a>
      <p>revenue this month</p>
    </rh-tile>
    <rh-tile compact>
      <rh-icon slot="icon" set="standard" icon="user" />
      <a slot="headline" href="/users">{data.stats.activeUsers} Users</a>
      <p>active accounts</p>
    </rh-tile>
  </div>

  <rh-card>
    <h3 slot="header">Recent Activity</h3>
    {#if lateActivity}
      <rh-table>
        <table>
          <thead>
            <tr>
              <th scope="col" data-label="Type">Type</th>
              <th scope="col" data-label="Description">Description</th>
              <th scope="col" data-label="Time">Time</th>
            </tr>
          </thead>
          <tbody>
            {#each lateActivity as item, i (i)}
              <tr>
                <td data-label="Type">
                  <rh-tag color={activityColor[item.type]}>{item.type}</rh-tag>
                </td>
                <td data-label="Description">{item.description}</td>
                <td data-label="Time">
                  <rh-timestamp date={item.timestamp} date-format="medium" time-format="short" />
                </td>
              </tr>
            {/each}
          </tbody>
        </table>
      </rh-table>
    {:else}
      <div style="display: flex; justify-content: center; padding: 48px 0">
        <rh-spinner size="lg" />
      </div>
    {/if}
    <rh-cta slot="footer" href="/orders">View all orders</rh-cta>
  </rh-card>

  <div class="dashboard-summary">
    <rh-card>
      <h3 slot="header">Quick Actions</h3>
      <div style="display: flex; flex-direction: column; gap: 16px">
        <rh-cta variant="primary" href="/products">Browse Products</rh-cta>
        <rh-cta variant="secondary" href="/orders">View Orders</rh-cta>
        <rh-cta variant="secondary" href="/settings">Manage Settings</rh-cta>
      </div>
    </rh-card>

    <rh-card>
      <h3 slot="header">Activity by Type</h3>
      <div style="display: flex; flex-direction: column; gap: 12px">
        {#each ['order', 'product', 'user', 'system'] as type (type)}
          <div style="display: flex; align-items: center; justify-content: space-between">
            <span style="text-transform: capitalize">{type}</span>
            <rh-badge number={byType(type)} />
          </div>
        {/each}
      </div>
    </rh-card>

    <rh-card>
      <h3 slot="header">System Status</h3>
      <div style="display: flex; flex-direction: column; gap: 12px">
        {#each ['API Gateway', 'Container Registry', 'Automation Hub', 'SSO Provider'] as service (service)}
          <div style="display: flex; align-items: center; justify-content: space-between">
            <span>{service}</span>
            <span
              style="display: flex; align-items: center; gap: 6px; color: var(--rh-color-status-success)"
            >
              <rh-icon
                set="ui"
                icon="check-circle-fill"
                style="color: var(--rh-color-status-success)"
              />
              Operational
            </span>
          </div>
        {/each}
      </div>
    </rh-card>
  </div>
</div>
