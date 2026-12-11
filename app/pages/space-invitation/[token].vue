<script setup lang="ts">
definePageMeta({
  layout: "default",
});

const route = useRoute();

const invitationId = computed(() =>
  typeof route.params.token === "string" ? route.params.token : "",
);
</script>

<template>
  <WorkspaceSpaceInvitationView :invitation-id="invitationId" />
</template>
