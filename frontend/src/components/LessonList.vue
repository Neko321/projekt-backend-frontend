<script>
export default {
  name: "LessonList",
  props: {
    availableClasses: { type: Array, required: true },
    adminAccess: { type: Boolean, default: false },
    alreadyBooked: { type: Function, required: true }
  },
  emits: ["register", "delete"],
  methods: {
    displayDate(dateValue) {
      return new Date(dateValue).toLocaleString("hu-HU", {
        year: "numeric", month: "2-digit", day: "2-digit",
        hour: "2-digit", minute: "2-digit"
      });
    }
  }
};
</script>

<template>
  <section class="lesson-section">
    <div class="section-heading">
      <div>
        <div class="section-kicker">Válassz programot</div>
        <h2 class="section-title">Meghirdetett nyílt órák</h2>
      </div>
      <span class="count-pill">{{ availableClasses.length }} óra</span>
    </div>

    <div v-if="availableClasses.length === 0" class="empty-state">
      <div>
        <span class="empty-state-mark" aria-hidden="true">✦</span>
        <p>Jelenleg nincs meghirdetett óra.<br>Gyere vissza később, hamarosan új programokkal jelentkezünk.</p>
      </div>
    </div>

    <div v-else class="lesson-grid">
      <article v-for="classEntry in availableClasses" :key="classEntry.id" class="lesson-card">
        <div>
          <div class="lesson-card-top">
            <div>
              <span class="room-pill">{{ classEntry.room }} terem</span>
              <h3 class="lesson-title">{{ classEntry.subject }}</h3>
              <p class="lesson-teacher">Tanár: {{ classEntry.teacher }}</p>
            </div>
            <span class="lesson-icon" aria-hidden="true">Ó</span>
          </div>

          <div class="lesson-details">
            <span><strong>Kezdés</strong> · {{ displayDate(classEntry.startTime) }}</span>
            <span><strong>Befejezés</strong> · {{ displayDate(classEntry.endTime) }}</span>
          </div>
        </div>

        <div class="lesson-card-bottom">
          <span class="capacity-value">{{ classEntry.freePlaces }} / {{ classEntry.capacity }} szabad hely</span>
          <template v-if="!adminAccess">
            <span v-if="alreadyBooked(classEntry.id)" class="capacity-pill">Már jelentkeztél</span>
            <button v-else-if="classEntry.freePlaces > 0" type="button" class="button button-primary" @click="$emit('register', classEntry.id)">Jelentkezem</button>
            <span v-else class="capacity-pill capacity-pill-full">Betelt az óra</span>
          </template>
          <button v-if="adminAccess" type="button" class="button button-danger" @click="$emit('delete', classEntry.id)">Óra törlése</button>
        </div>
      </article>
    </div>
  </section>
</template>
