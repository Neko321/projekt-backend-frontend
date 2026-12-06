<script>
export default {
  name: "AdminDashboard",
  props: {
    availableClasses: { type: Array, required: true }
  },
  emits: ["create", "delete"],
  data() {
    return {
      lessonDraft: {
        subject: "",
        teacher: "",
        room: "",
        startTime: "",
        endTime: "",
        capacity: 20
      }
    };
  },
  computed: {
    classTotal() {
      return this.availableClasses.length;
    },
    seatCapacityTotal() {
      return this.availableClasses.reduce((runningTotal, classEntry) => runningTotal + Number(classEntry.capacity), 0);
    }
  },
  methods: {
    submitNewClass() {
      const classPayload = {
        subject: this.lessonDraft.subject.trim(),
        teacher: this.lessonDraft.teacher.trim(),
        room: this.lessonDraft.room.trim(),
        startTime: this.lessonDraft.startTime,
        endTime: this.lessonDraft.endTime,
        capacity: Number(this.lessonDraft.capacity)
      };

      if (!classPayload.subject || !classPayload.teacher || !classPayload.room) {
        alert("Kérlek, tölts ki minden mezőt!");
        return;
      }

      if (new Date(classPayload.startTime) >= new Date(classPayload.endTime)) {
        alert("A befejezés időpontja legyen később, mint a kezdés!");
        return;
      }

      this.$emit("create", classPayload);
      this.lessonDraft = {
        subject: "",
        teacher: "",
        room: "",
        startTime: "",
        endTime: "",
        capacity: 20
      };
    },
    displayDate(dateValue) {
      return new Date(dateValue).toLocaleString("hu-HU");
    }
  }
};
</script>

<template>
  <section>
    <div class="mb-5 grid gap-3 sm:grid-cols-3">
      <div class="rounded-2xl bg-white p-5 shadow-sm">
        <div class="text-xs font-bold uppercase tracking-wide text-slate-400">Meghirdetett órák</div>
        <div class="mt-2 text-3xl font-black text-slate-900">{{ classTotal }}</div>
      </div>
      <div class="rounded-2xl bg-white p-5 shadow-sm">
        <div class="text-xs font-bold uppercase tracking-wide text-slate-400">Összes férőhely</div>
        <div class="mt-2 text-3xl font-black text-slate-900">{{ seatCapacityTotal }}</div>
      </div>
      <div class="rounded-2xl bg-white p-5 shadow-sm">
        <div class="text-xs font-bold uppercase tracking-wide text-slate-400">Kezelési jogosultság</div>
        <div class="mt-2 text-lg font-black text-emerald-700">Adminisztrátor</div>
      </div>
    </div>

    <div class="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(300px,.85fr)]">
      <div class="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
        <h2 class="text-xl font-black text-slate-900">Új óra létrehozása</h2>
        <p class="mt-1 text-sm text-slate-500">A backend ellenőrzi a teremütközést mentés előtt.</p>

        <form @submit.prevent="submitNewClass" class="mt-5 space-y-4">
          <div>
            <label class="form-label">Tantárgy neve</label>
            <input v-model="lessonDraft.subject" class="form-input" required placeholder="Például Matematika">
          </div>
          <div>
            <label class="form-label">Tanár neve</label>
            <input v-model="lessonDraft.teacher" class="form-input" required placeholder="Például Kovács Péter">
          </div>
          <div class="grid gap-4 sm:grid-cols-2">
            <div>
              <label class="form-label">Terem</label>
              <input v-model="lessonDraft.room" class="form-input" required placeholder="A1">
            </div>
            <div>
              <label class="form-label">Maximális létszám</label>
              <input v-model.number="lessonDraft.capacity" type="number" min="1" class="form-input" required>
            </div>
          </div>
          <div>
            <label class="form-label">Kezdés időpontja</label>
            <input v-model="lessonDraft.startTime" type="datetime-local" class="form-input" required>
          </div>
          <div>
            <label class="form-label">Befejezés időpontja</label>
            <input v-model="lessonDraft.endTime" type="datetime-local" class="form-input" required>
          </div>
          <button class="btn-primary w-full">Óra meghirdetése</button>
        </form>
      </div>

      <div class="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
        <h2 class="text-xl font-black text-slate-900">Meghirdetett órák</h2>
        <div v-if="availableClasses.length === 0" class="mt-4 text-sm text-slate-500">Még nincs meghirdetett óra.</div>
        <div class="mt-4 space-y-3">
          <article v-for="classEntry in availableClasses" :key="classEntry.id" class="rounded-xl bg-slate-50 p-4">
            <div class="font-extrabold text-slate-900">{{ classEntry.subject }}</div>
            <div class="mt-1 text-xs leading-5 text-slate-500">{{ classEntry.teacher }} · {{ classEntry.room }} terem</div>
            <div class="text-xs text-slate-500">{{ displayDate(classEntry.startTime) }}</div>
            <div class="mt-3 flex items-center justify-between gap-2">
              <span class="text-xs font-bold text-indigo-700">{{ classEntry.booked }} / {{ classEntry.capacity }} fő</span>
              <button @click="$emit('delete', classEntry.id)" class="btn-danger">Törlés</button>
            </div>
          </article>
        </div>
      </div>
    </div>
  </section>
</template>
