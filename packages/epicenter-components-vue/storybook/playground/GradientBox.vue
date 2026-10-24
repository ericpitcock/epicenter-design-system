<script>
  export default {
    props: {
      gradient: {
        type: String,
        required: true,
      },
      noise: {
        type: String,
        default: '',
      },
      noiseOpacity: {
        type: Number,
        default: 0.2,
      },
      noiseBlendMode: {
        type: String,
        default: 'overlay',
      },
      noiseSize: {
        type: Number,
        default: 200,
      },
    },
    computed: {
      boxStyle() {
        return {
          'background': this.gradient,
          '--noise': this.noise ? `url("${this.noise}")` : 'none',
          '--noise-opacity': this.noiseOpacity,
          '--noise-blend-mode': this.noiseBlendMode,
          '--noise-size': `${this.noiseSize}px`,
        }
      },
    },
  }
</script>

<template>
  <div
    class="gradient-box"
    :style="boxStyle"
  >
    <slot />
  </div>
</template>

<style scoped>
  .gradient-box {
    position: relative;
    isolation: isolate;
    display: flex;
    align-items: center;
    justify-content: center;
    color: white;
    font-weight: bold;
    text-align: center;
  }

  .gradient-box::before {
    content: '';
    position: absolute;
    inset: 0;
    z-index: -1;
    pointer-events: none;
    background: var(--noise) repeat 0 0 / var(--noise-size);
    opacity: var(--noise-opacity);
    mix-blend-mode: var(--noise-blend-mode);
  }
</style>
