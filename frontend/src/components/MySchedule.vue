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
    <h2 class="mb-4 text-xl font-black text-slate-900">Saját menetrendem</h2>
    <div v-if="savedBookings.length === 0" class="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
      Még nem jelentkeztél egyetlen órára sem.
    </div>
    <div class="space-y-3">
      <article v-for="bookingEntry in savedBookings" :key="bookingEntry.registrationId" class="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div>
          <h3 class="font-black text-slate-900">{{ bookingEntry.subject }}</h3>
          <p class="mt-1 text-sm text-slate-500">{{ bookingEntry.teacher }} · {{ bookingEntry.room }} terem</p>
          <p class="mt-2 text-sm font-bold text-indigo-700">{{ displayDate(bookingEntry.startTime) }} – {{ displayDate(bookingEntry.endTime) }}</p>
        </div>
        <button @click="$emit('cancel', bookingEntry.registrationId)" class="btn-danger">Jelentkezés visszamondása</button>
      </article>
    </div>
  </section>
</template>
