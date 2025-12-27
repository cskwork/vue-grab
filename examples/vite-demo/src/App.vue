<script setup lang="ts">
import { ref } from 'vue';
import HelloWorld from './components/HelloWorld.vue';
import Counter from './components/Counter.vue';
import Card from './components/Card.vue';

const showInfo = ref(true);
</script>

<template>
  <div class="app">
    <header class="header">
      <h1>Vue Grab Demo</h1>
      <p class="subtitle">Hold <kbd>Cmd/Ctrl + C</kbd> and click any element</p>
    </header>

    <main class="main">
      <section class="demo-section">
        <h2>Components</h2>
        <div class="component-grid">
          <HelloWorld msg="Hello from Vue Grab!" />
          <Counter :initial-count="5" />
          <Card title="Sample Card" v-if="showInfo">
            <p>This is a card component with a slot.</p>
            <button @click="showInfo = false">Hide me</button>
          </Card>
        </div>
      </section>

      <section class="demo-section">
        <h2>Nested Components</h2>
        <Card title="Outer Card">
          <Card title="Inner Card">
            <Counter :initial-count="0" />
          </Card>
        </Card>
      </section>

      <section class="demo-section">
        <h2>Plain HTML</h2>
        <div class="html-demo">
          <button class="btn btn-primary">Primary Button</button>
          <button class="btn btn-secondary">Secondary Button</button>
          <input type="text" placeholder="Text input" />
        </div>
      </section>
    </main>

    <footer class="footer">
      <p>Vue Grab - Grab any element for AI coding tools</p>
    </footer>
  </div>
</template>

<style scoped>
.app {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

.header {
  background: linear-gradient(135deg, #42b883 0%, #35495e 100%);
  color: white;
  padding: 2rem;
  text-align: center;
}

.header h1 {
  margin: 0 0 0.5rem;
  font-size: 2.5rem;
}

.subtitle {
  opacity: 0.9;
  font-size: 1.1rem;
}

kbd {
  background: rgba(255, 255, 255, 0.2);
  padding: 0.2rem 0.5rem;
  border-radius: 4px;
  font-family: monospace;
}

.main {
  flex: 1;
  padding: 2rem;
  max-width: 1200px;
  margin: 0 auto;
  width: 100%;
}

.demo-section {
  margin-bottom: 3rem;
}

.demo-section h2 {
  color: #35495e;
  border-bottom: 2px solid #42b883;
  padding-bottom: 0.5rem;
  margin-bottom: 1.5rem;
}

.component-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 1.5rem;
}

.html-demo {
  display: flex;
  gap: 1rem;
  flex-wrap: wrap;
  align-items: center;
}

.btn {
  padding: 0.75rem 1.5rem;
  border: none;
  border-radius: 8px;
  font-size: 1rem;
  cursor: pointer;
  transition: transform 0.2s, box-shadow 0.2s;
}

.btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

.btn-primary {
  background: #42b883;
  color: white;
}

.btn-secondary {
  background: #35495e;
  color: white;
}

input {
  padding: 0.75rem 1rem;
  border: 2px solid #ddd;
  border-radius: 8px;
  font-size: 1rem;
  transition: border-color 0.2s;
}

input:focus {
  outline: none;
  border-color: #42b883;
}

.footer {
  background: #35495e;
  color: white;
  padding: 1rem;
  text-align: center;
}
</style>
