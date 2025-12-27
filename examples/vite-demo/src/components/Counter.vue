<script setup lang="ts">
import { ref } from 'vue';

const props = defineProps<{
  initialCount?: number;
}>();

const count = ref(props.initialCount ?? 0);

function increment() {
  count.value++;
}

function decrement() {
  count.value--;
}
</script>

<template>
  <div class="counter">
    <h3>Counter</h3>
    <div class="counter-display">{{ count }}</div>
    <div class="counter-buttons">
      <button @click="decrement" class="btn-decrement">-</button>
      <button @click="increment" class="btn-increment">+</button>
    </div>
  </div>
</template>

<style scoped>
.counter {
  background: white;
  border-radius: 12px;
  padding: 1.5rem;
  text-align: center;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);
}

h3 {
  color: #35495e;
  margin: 0 0 1rem;
}

.counter-display {
  font-size: 3rem;
  font-weight: bold;
  color: #42b883;
  margin: 1rem 0;
}

.counter-buttons {
  display: flex;
  gap: 1rem;
  justify-content: center;
}

button {
  width: 48px;
  height: 48px;
  border: none;
  border-radius: 50%;
  font-size: 1.5rem;
  cursor: pointer;
  transition: transform 0.2s, box-shadow 0.2s;
}

button:hover {
  transform: scale(1.1);
}

.btn-increment {
  background: #42b883;
  color: white;
}

.btn-decrement {
  background: #e74c3c;
  color: white;
}
</style>
