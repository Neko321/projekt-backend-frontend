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
    <div class="admin-metrics">
      <div class="metric-card">
        <p class="metric-label">Meghirdetett órák</p>
        <p class="metric-value">{{ classTotal }}</p>
      </div>
      <div class="metric-card">
        <p class="metric-label">Összes férőhely</p>
        <p class="metric-value">{{ seatCapacityTotal }}</p>
      </div>
      <div class="metric-card">
        <p class="metric-label">Kezelési jogosultság</p>
        <p class="metric-value metric-value-text">Adminisztrátor</p>
      </div>
    </div>

    <div class="admin-layout">
      <div class="admin-panel">
        <div class="section-kicker">Programkezelés</div>
        <h2 class="panel-heading">Új óra létrehozása</h2>
        <p class="panel-description">A backend mentés előtt ellenőrzi a teremütközést.</p>

        <form class="admin-form" @submit.prevent="submitNewClass">
          <div class="form-field">
            <label class="form-label" for="lesson-subject">Tantárgy neve</label>
            <input id="lesson-subject" v-model="lessonDraft.subject" class="form-input" required placeholder="Például matematika">
          </div>
          <div class="form-field">
            <label class="form-label" for="lesson-teacher">Tanár neve</label>
            <input id="lesson-teacher" v-model="lessonDraft.teacher" class="form-input" required placeholder="Például Kovács Péter">
          </div>
          <div class="form-row">
            <div class="form-field">
              <label class="form-label" for="lesson-room">Terem</label>
              <input id="lesson-room" v-model="lessonDraft.room" class="form-input" required placeholder="A1">
            </div>
            <div class="form-field">
              <label class="form-label" for="lesson-capacity">Maximális létszám</label>
              <input id="lesson-capacity" v-model.number="lessonDraft.capacity" type="number" min="1" class="form-input" required>
            </div>
          </div>
          <div class="form-field">
            <label class="form-label" for="lesson-start">Kezdés időpontja</label>
            <input id="lesson-start" v-model="lessonDraft.startTime" type="datetime-local" class="form-input" required>
          </div>
          <div class="form-field">
            <label class="form-label" for="lesson-end">Befejezés időpontja</label>
            <input id="lesson-end" v-model="lessonDraft.endTime" type="datetime-local" class="form-input" required>
          </div>
          <button class="button button-primary">Óra meghirdetése</button>
        </form>
      </div>

      <div class="admin-panel">
        <div class="section-kicker">Áttekintés</div>
        <h2 class="panel-heading">Meghirdetett órák</h2>
        <div v-if="availableClasses.length === 0" class="empty-state">
          <p>Még nincs meghirdetett óra.</p>
        </div>
        <div v-else class="class-list">
          <article v-for="classEntry in availableClasses" :key="classEntry.id" class="admin-class">
            <div class="admin-class-top">
              <h3 class="admin-class-title">{{ classEntry.subject }}</h3>
              <span class="booking-count">{{ classEntry.booked }} / {{ classEntry.capacity }} fő</span>
            </div>
            <p class="admin-class-meta">{{ classEntry.teacher }} · {{ classEntry.room }} terem</p>
            <p class="admin-class-time">{{ displayDate(classEntry.startTime) }}</p>
            <div class="admin-class-bottom">
              <span class="room-pill">{{ classEntry.room }} terem</span>
              <button type="button" class="button button-danger" @click="$emit('delete', classEntry.id)">Törlés</button>
            </div>
          </article>
        </div>
      </div>
    </div>
  </section>
</template>
