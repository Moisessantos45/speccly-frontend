<script setup lang="ts">
definePageMeta({
  layout: "default",
});

const route = useRoute();

const invitationId = computed(() => {
  const q = route.query.invitation_id ?? route.query.token;
  return typeof q === "string" ? q : "";
});
</script>

<template>
  <WorkspaceSpaceInvitationView :invitation-id="invitationId" />
</template>
