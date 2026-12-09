<script lang="ts">
  import type { User } from '#lib/types';

  let { data } = $props();

  const statusColor: Record<User['status'], string> = {
    active: 'green',
    pending: 'yellow',
    inactive: 'red',
  };

  const roleColor: Record<User['role'], string> = {
    admin: 'purple',
    developer: 'blue',
    operator: 'teal',
    viewer: 'orange',
  };

  function avatarProps(user: User) {
    if (user.avatar.type === 'photo') {
      return { plain: true, src: user.avatar.src, name: user.name };
    }
    return { plain: true, pattern: user.avatar.type, name: user.name };
  }
</script>

<div class="page-grid">
  <div class="page-header">
    <h1>Users</h1>
  </div>

  <rh-table>
    <table>
      <thead>
        <tr>
          <th scope="col" data-label="Avatar"></th>
          <th scope="col" data-label="Name">Name</th>
          <th scope="col" data-label="Email">Email</th>
          <th scope="col" data-label="Role">Role</th>
          <th scope="col" data-label="Status">Status</th>
          <th scope="col" data-label="Joined">Joined</th>
        </tr>
      </thead>
      <tbody>
        {#each data.users as user (user.id)}
          <tr>
            <td data-label="Avatar">
              <rh-avatar {...avatarProps(user)} />
            </td>
            <td data-label="Name"><strong>{user.name}</strong></td>
            <td data-label="Email">{user.email}</td>
            <td data-label="Role"><rh-tag color={roleColor[user.role]}>{user.role}</rh-tag></td>
            <td data-label="Status">
              <rh-tag color={statusColor[user.status]}>{user.status}</rh-tag>
            </td>
            <td data-label="Joined">
              <rh-timestamp date={user.joinDate} date-format="medium" />
            </td>
          </tr>
        {/each}
      </tbody>
    </table>
  </rh-table>
</div>
