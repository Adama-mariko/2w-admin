<script lang="ts">
  import PageHeader from "#lib/components/layout/PageHeader.svelte"
  import AboutCard from "#lib/components/settings/AboutCard.svelte"
  import AccountCard from "#lib/components/settings/AccountCard.svelte"
  import SecurityCard from "#lib/components/settings/SecurityCard.svelte"
</script>

<PageHeader title="Paramètres" subtitle="Ton compte administrateur et les infos de l’app" />

<div class="grid items-start gap-5 p-8 lg:grid-cols-2">
  <div class="flex flex-col gap-5">
    <AccountCard />
    <AboutCard />
  </div>
  <SecurityCard />
</div>
