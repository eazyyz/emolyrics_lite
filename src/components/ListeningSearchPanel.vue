<script setup>
defineProps({
  title: { type: String, required: true },
  description: { type: String, required: true },
  fieldLabel: { type: String, required: true },
  placeholder: { type: String, required: true },
  action: { type: String, required: true },
})
</script>

<template>
  <section class="listening-search-panel" aria-labelledby="listening-title">
    <header>
      <h1 id="listening-title">{{ title }}</h1>
      <p>{{ description }}</p>
    </header>

    <label class="listening-search-field">
      <span>{{ fieldLabel }}</span>
      <input :placeholder="placeholder" type="search" disabled />
    </label>
    <button class="listening-search-action" type="button" disabled>{{ action }}</button>
  </section>
</template>

<style scoped>
.listening-search-panel {
  width: 90%;
  max-width: 650px;
  margin: 30px auto 0;
  padding: 40px;
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 30px;
  background: rgba(255, 255, 255, 0.05);
  box-shadow: 0 8px 32px rgba(31, 38, 135, 0.37);
}

.listening-search-panel header {
  margin-bottom: 25px;
  padding-bottom: 20px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.06);
  text-align: center;
}

.listening-search-panel h1 {
  margin-bottom: 8px;
  background: linear-gradient(135deg, #fff, #dcd1ff);
  background-clip: text;
  color: transparent;
  font-size: 28px;
  font-weight: 700;
}

.listening-search-panel header p {
  color: var(--text-secondary);
  font-size: 14px;
}

.listening-search-field {
  display: grid;
  gap: 8px;
  color: var(--text-secondary);
}

.listening-search-field input {
  width: 100%;
  min-width: 0;
  padding: 12px 20px;
  border: 1px solid var(--line);
  border-radius: 12px;
  background: rgba(0, 0, 0, 0.25);
  color: var(--text-primary);
}

.listening-search-field input::placeholder {
  color: rgba(255, 255, 255, 0.55);
}

.listening-search-action {
  width: 100%;
  margin-top: 24px;
  padding: 15px 20px;
  border-radius: 15px;
  background: linear-gradient(135deg, #6d30ff, #a177ff);
  color: #fff;
  font-size: 18px;
  font-weight: 700;
}

.listening-search-action:disabled {
  opacity: 0.5;
}

@media (max-width: 768px) {
  .listening-search-panel {
    width: 100%;
    margin-top: 16px;
    padding: 25px 20px;
    border-radius: 24px;
  }

  .listening-search-panel h1 {
    font-size: 24px;
  }
}
</style>
