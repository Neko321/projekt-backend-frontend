<script>
export default {
  name: "MySchedule",
  props: {
    savedBookings: { type: Array, required: true }
  },
  emits: ["cancel"],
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
  <section>
    <div class="section-heading">
      <div>
        <div class="section-kicker">Személyes programod</div>
        <h2 class="section-title">Saját menetrendem</h2>
      </div>
      <span class="count-pill">{{ savedBookings.length }} foglalás</span>
    </div>

    <div v-if="savedBookings.length === 0" class="empty-state">
      <div>
        <span class="empty-state-mark" aria-hidden="true">◷</span>
        <p>Még nem jelentkeztél egyetlen órára sem.<br>Nézz körül a meghirdetett programok között!</p>
      </div>
    </div>

    <div v-else class="schedule-list">
      <article v-for="bookingEntry in savedBookings" :key="bookingEntry.registrationId" class="schedule-card">
        <div>
          <h3 class="schedule-subject">{{ bookingEntry.subject }}</h3>
          <p class="schedule-meta">{{ bookingEntry.teacher }} · {{ bookingEntry.room }} terem</p>
          <p class="schedule-time">{{ displayDate(bookingEntry.startTime) }} – {{ displayDate(bookingEntry.endTime) }}</p>
        </div>
        <button type="button" class="button button-danger" @click="$emit('cancel', bookingEntry.registrationId)">Jelentkezés visszamondása</button>
      </article>
    </div>
  </section>
</template>
