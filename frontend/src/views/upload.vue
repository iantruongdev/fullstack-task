<template>
	<div class="upload-page">
	  <h1>File Upload</h1>
	  <Uploader />
	</div>
  </template>
  
  <script setup lang="ts">
  import Uploader from '@/components/upload/uploader.vue';
  </script>
  
  <style lang="scss" scoped>
  .upload-page {
	padding: 2rem;
	max-width: 1200px;
	margin: 0 auto;
  
	h1 {
	  margin-bottom: 2rem;
	}
  }
  </style>