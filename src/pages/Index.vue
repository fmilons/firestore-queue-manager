
<template>
  <q-page class="q-pa-md">
    <div class="text-h4 text-center q-mb-md">
      Queue Management System
    </div>

    <q-card class="q-pa-md q-mb-md">
      <div class="text-h6 q-mb-md">
        Administrator Access
      </div>

      <div v-if="!isAdmin">
        <q-input
          v-model="adminEmail"
          outlined
          label="Admin Email"
          class="q-mb-md"
        />

        <q-input
          v-model="adminPassword"
          outlined
          type="password"
          label="Password"
          class="q-mb-md"
        />

        <q-btn
          color="primary"
          label="Admin Login"
          @click="loginAdmin"
        />

        <div class="text-negative q-mt-sm">
          {{ loginError }}
        </div>
      </div>

      <div v-else>
        <div class="text-positive q-mb-md">
          Administrator logged in
        </div>

        <q-btn
          color="negative"
          label="Logout"
          @click="logoutAdmin"
        />
      </div>
    </q-card>

    <q-card class="q-pa-md q-mb-md">
      <div class="text-h6 q-mb-md">
        Join the Queue
      </div>

      <q-input
        v-model="name"
        outlined
        label="Enter your name"
        class="q-mb-md"
        @keyup.enter="joinQueue"
      />

      <q-btn
        color="primary"
        label="Join Queue"
        class="full-width"
        :disable="!ready"
        @click="joinQueue"
      />

      <div class="text-negative q-mt-sm">
        {{ queueError }}
      </div>
    </q-card>

    <q-card class="q-pa-md">
      <div class="text-h6 q-mb-md">
        Current Queue
      </div>

      <p v-if="activeQueue.length === 0">
        No active entries.
      </p>

      <q-list v-else separator>
        <q-item
          v-for="(entry, index) in activeQueue"
          :key="entry.id"
        >
          <q-item-section avatar>
            {{ index + 1 }}
          </q-item-section>

          <q-item-section>
            <q-item-label>{{ entry.name }}</q-item-label>
            <q-item-label caption>
              {{ entry.status }}
            </q-item-label>
          </q-item-section>

          <q-item-section side v-if="isAdmin">
            <q-btn
              v-if="entry.status === 'waiting'"
              color="primary"
              label="Serve"
              @click="updateStatus(entry.id, 'serving')"
            />

            <q-btn
              v-if="entry.status === 'serving'"
              color="positive"
              label="Complete"
              @click="updateStatus(entry.id, 'completed')"
            />
          </q-item-section>
        </q-item>
      </q-list>
    </q-card>
  </q-page>
</template>

<script>
import firebase from 'firebase/app'
import db, { firebaseApp, authReady } from 'boot/firebase'

export default {
  data () {
    return {
      name: '',
      queue: [],
      adminEmail: '',
      adminPassword: '',
      isAdmin: false,
      loginError: '',
      queueError: '',
      ready: false,
      unsubscribe: null,
      unsubscribeAuth: null
    }
  },

  computed: {
    activeQueue () {
      return this.queue.filter(entry =>
        entry.status !== 'completed'
      )
    }
  },

  methods: {
    async checkAdmin (user) {
      this.isAdmin = false

      if (!user || user.isAnonymous) return

      try {
        const adminDoc = await db.collection('admins')
          .doc(user.uid).get()

        const currentUser = firebaseApp.auth().currentUser

        if (currentUser && currentUser.uid === user.uid) {
          this.isAdmin = adminDoc.exists &&
            adminDoc.data().role === 'admin'
        }
      } catch (error) {
        console.error('Admin verification failed:', error)
      }
    },

    async loginAdmin () {
      this.loginError = ''

      try {
        await firebaseApp.auth().signInWithEmailAndPassword(
          this.adminEmail,
          this.adminPassword
        )

        this.adminPassword = ''
      } catch (error) {
        this.loginError = 'Login failed. Check your credentials.'
      }
    },

    async logoutAdmin () {
      this.isAdmin = false

      try {
        await firebaseApp.auth().signOut()
        await firebaseApp.auth().signInAnonymously()
      } catch (error) {
        console.error('Logout failed:', error)
      }
    },

    async initialize () {
      try {
        await authReady

        this.unsubscribeAuth = firebaseApp.auth()
          .onAuthStateChanged(user => {
            this.ready = false
            this.isAdmin = false

            if (this.unsubscribe) {
              this.unsubscribe()
              this.unsubscribe = null
            }

            this.queue = []

            if (!user) return

            this.checkAdmin(user)

            this.unsubscribe = db.collection('queue')
              .orderBy('createdAt', 'asc')
              .onSnapshot(snapshot => {
                this.queue = snapshot.docs.map(doc => ({
                  ...doc.data(),
                  id: doc.id
                }))

                this.queueError = ''
                this.ready = true
              }, error => {
                this.queueError = 'Unable to read queue.'
                console.error('Queue read failed:', error)
              })
          })
      } catch (error) {
        this.queueError = 'Authentication failed.'
        console.error(error)
      }
    },

    async joinQueue () {
      const user = firebaseApp.auth().currentUser

      if (!this.name.trim() || !user || !this.ready) return

      try {
        await db.collection('queue').add({
          name: this.name.trim(),
          userId: user.uid,
          status: 'waiting',
          createdAt: firebase.firestore.FieldValue.serverTimestamp()
        })

        this.name = ''
        this.queueError = ''
      } catch (error) {
        this.queueError = 'Unable to join queue.'
        console.error(error)
      }
    },

    async updateStatus (id, status) {
      if (!this.isAdmin) return

      try {
        await db.collection('queue').doc(id).update({
          status: status
        })
      } catch (error) {
        this.queueError = 'Unable to update status.'
        console.error(error)
      }
    }
  },

  created () {
    this.initialize()
  },

  beforeDestroy () {
    if (this.unsubscribe) this.unsubscribe()
    if (this.unsubscribeAuth) this.unsubscribeAuth()
  }
}
</script>
