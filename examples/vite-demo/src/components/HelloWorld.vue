<script setup lang="ts">
defineProps<{
  msg: string;
}>();
</script>

<template>
  <div class="hello-world">
    <h3>{{ msg }}</h3>
    <p>This is the HelloWorld component.</p>
    <ul>
      <li>Item 1</li>
      <li>Item 2</li>
      <li>Item 3</li>
    </ul>
  </div>
</template>

<style scoped>
.hello-world {
  background: linear-gradient(135deg, #f5f7fa 0%, #e4e8ec 100%);
  border-radius: 12px;
  padding: 1.5rem;
  border: 1px solid #ddd;
}

h3 {
  color: #42b883;
  margin: 0 0 1rem;
}

ul {
  margin: 0;
  padding-left: 1.5rem;
}

li {
  margin: 0.5rem 0;
}
</style>
