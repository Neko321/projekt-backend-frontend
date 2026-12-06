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
  <section>
    <div class="mb-4 flex items-center justify-between gap-3">
      <h2 class="text-xl font-black text-slate-900">Meghirdetett nyílt órák</h2>
      <span class="rounded-full bg-indigo-50 px-3 py-1 text-xs font-extrabold text-indigo-700">{{ availableClasses.length }} óra</span>
    </div>

    <div v-if="availableClasses.length === 0" class="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
      Jelenleg nincs meghirdetett óra.
    </div>

    <div class="grid gap-4 md:grid-cols-2">
      <article v-for="classEntry in availableClasses" :key="classEntry.id" class="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
        <div class="flex items-start justify-between gap-3">
          <div>
            <span class="rounded-full bg-indigo-50 px-3 py-1 text-[11px] font-black uppercase tracking-wide text-indigo-700">{{ classEntry.room }} terem</span>
            <h3 class="mt-3 text-xl font-black text-slate-900">{{ classEntry.subject }}</h3>
            <p class="mt-1 text-sm text-slate-500">Tanár: {{ classEntry.teacher }}</p>
          </div>
          <div class="text-2xl">📘</div>
        </div>

        <div class="mt-5 space-y-2 text-sm text-slate-600">
          <p>🗓 Kezdés: <strong>{{ displayDate(classEntry.startTime) }}</strong></p>
          <p>🏁 Befejezés: {{ displayDate(classEntry.endTime) }}</p>
          <p>👥 Szabad hely: <strong>{{ classEntry.freePlaces }} / {{ classEntry.capacity }}</strong></p>
        </div>

        <div class="mt-5 flex flex-wrap items-center gap-2">
          <template v-if="!adminAccess">
            <button v-if="alreadyBooked(classEntry.id)" disabled class="rounded-xl bg-emerald-50 px-4 py-2.5 text-sm font-extrabold text-emerald-700">Már jelentkeztél</button>
            <button v-else-if="classEntry.freePlaces > 0" @click="$emit('register', classEntry.id)" class="btn-primary flex-1">Jelentkezem az órára</button>
            <span v-else class="rounded-xl bg-rose-50 px-4 py-2.5 text-sm font-extrabold text-rose-700">Betelt az óra</span>
          </template>
          <button v-if="adminAccess" @click="$emit('delete', classEntry.id)" class="btn-danger">Óra törlése</button>
        </div>
      </article>
    </div>
  </section>
</template>
