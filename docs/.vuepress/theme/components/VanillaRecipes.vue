<script setup lang="ts">
import { VANILLA_RECIPES } from '../vanilla-recipes'
import { pad2 as pad, resolveImagePath } from '../utils'
</script>

<template>
  <div class="vanilla-recipes">
    <article
      v-for="(recipe, index) in VANILLA_RECIPES"
      :key="recipe.name"
      class="vanilla-recipe"
      :class="{ 'vanilla-recipe--type': !recipe.image }"
    >
      <header class="vanilla-recipe__top">
        <span class="vanilla-recipe__no">V-{{ pad(index + 1) }}</span>
        <span class="chip">{{ recipe.tag }}</span>
      </header>

      <div v-if="recipe.image" class="vanilla-recipe__plate">
        <img
          :src="resolveImagePath(recipe.image)"
          :alt="recipe.name"
          class="zoomable"
          loading="lazy"
        />
      </div>
      <div v-else class="vanilla-recipe__plate vanilla-recipe__type">
        <span>{{ recipe.en }}</span>
      </div>

      <div class="vanilla-recipe__body">
        <h3 class="vanilla-recipe__title">{{ recipe.name }}</h3>
        <p class="vanilla-recipe__en">{{ recipe.en }}</p>

        <ul v-if="recipe.ingredients?.length" class="vanilla-recipe__ingredients">
          <li v-for="ingredient in recipe.ingredients" :key="ingredient.name">
            <span>{{ ingredient.name }}</span>
            <span v-if="ingredient.count" class="vanilla-recipe__qty">×{{ ingredient.count }}</span>
          </li>
        </ul>

        <p v-if="recipe.note" class="vanilla-recipe__note">{{ recipe.note }}</p>
      </div>
    </article>
  </div>
</template>
