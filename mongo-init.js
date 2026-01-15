// ===========================================
// MongoDB Initialization Script
// ===========================================
// This script runs when MongoDB container starts for the first time

// Switch to the famai database
db = db.getSiblingDB('famai');

// ===========================================
// Collections
// ===========================================

// Users collection
db.createCollection('users');
db.users.createIndex({ "email": 1 }, { unique: true });
db.users.createIndex({ "phone": 1 }, { unique: true, sparse: true });
db.users.createIndex({ "created_at": 1 });

// Contacts collection
db.createCollection('contacts');
db.contacts.createIndex({ "user_id": 1, "phone": 1 }, { unique: true });
db.contacts.createIndex({ "user_id": 1, "name": 1 });
db.contacts.createIndex({ "user_id": 1, "warmth.status": 1 });
db.contacts.createIndex({ "user_id": 1, "warmth.next_contact_date": 1 });
db.contacts.createIndex({ "user_id": 1, "tags": 1 });
db.contacts.createIndex({ "user_id": 1, "created_at": -1 });

// Events collection
db.createCollection('events');
db.events.createIndex({ "user_id": 1, "start_date": 1 });
db.events.createIndex({ "user_id": 1, "event_type": 1, "start_date": 1 });
db.events.createIndex({ "user_id": 1, "contact_ids": 1 });
db.events.createIndex({ "user_id": 1, "is_completed": 1, "start_date": 1 });

// Tasks collection
db.createCollection('tasks');
db.tasks.createIndex({ "user_id": 1, "created_at": -1 });
db.tasks.createIndex({ "user_id": 1, "status": 1, "created_at": -1 });
db.tasks.createIndex({ "user_id": 1, "assignee_id": 1, "created_at": -1 });
db.tasks.createIndex({ "user_id": 1, "deadline": 1 });

// Messages collection
db.createCollection('messages');
db.messages.createIndex({ "contact_id": 1, "created_at": -1 });
db.messages.createIndex({ "user_id": 1, "created_at": -1 });
db.messages.createIndex({ "whatsapp_message_id": 1 }, { unique: true, sparse: true });
db.messages.createIndex({ "created_at": 1 }, { expireAfterSeconds: 31536000 }); // 1 year TTL

// Interactions collection (for warmth tracking)
db.createCollection('interactions');
db.interactions.createIndex({ "contact_id": 1, "date": -1 });
db.interactions.createIndex({ "user_id": 1, "date": -1 });

// AI Style profiles
db.createCollection('style_profiles');
db.style_profiles.createIndex({ "contact_id": 1 }, { unique: true });

// WhatsApp instances
db.createCollection('whatsapp_instances');
db.whatsapp_instances.createIndex({ "user_id": 1 }, { unique: true });

// Business module
db.createCollection('business_profiles');
db.business_profiles.createIndex({ "user_id": 1 }, { unique: true });
db.business_profiles.createIndex({ "updated_at": -1 });

db.createCollection('business_products');
db.business_products.createIndex({ "user_id": 1, "created_at": -1 });
db.business_products.createIndex({ "user_id": 1, "active": 1 });
db.business_products.createIndex({ "user_id": 1, "tags": 1 });

db.createCollection('business_orders');
db.business_orders.createIndex({ "user_id": 1, "created_at": -1 });
db.business_orders.createIndex({ "user_id": 1, "status": 1, "created_at": -1 });
db.business_orders.createIndex({ "user_id": 1, "contact_id": 1, "created_at": -1 });

// User settings
db.createCollection('user_settings');
db.user_settings.createIndex({ "user_id": 1 }, { unique: true });

// Event reminders (dedupe reminder sending)
db.createCollection('event_reminders');
db.event_reminders.createIndex({ "event_id": 1, "reminder_key": 1 }, { unique: true });
db.event_reminders.createIndex({ "created_at": 1 });

// Digests
db.createCollection('digests');
db.digests.createIndex({ "user_id": 1, "created_at": -1 });

// Scheduled tasks (reminders, calls)
db.createCollection('scheduled_tasks');
db.scheduled_tasks.createIndex({ "user_id": 1, "scheduled_at": 1 });
db.scheduled_tasks.createIndex({ "status": 1, "scheduled_at": 1 });
db.scheduled_tasks.createIndex({ "contact_id": 1 });

// AI Conversation history
db.createCollection('ai_conversations');
db.ai_conversations.createIndex({ "user_id": 1, "created_at": -1 });
db.ai_conversations.createIndex({ "contact_id": 1, "created_at": -1 });

// Notifications
db.createCollection('notifications');
db.notifications.createIndex({ "user_id": 1, "created_at": -1 });
db.notifications.createIndex({ "user_id": 1, "read": 1 });
db.notifications.createIndex({ "created_at": 1 }, { expireAfterSeconds: 2592000 }); // 30 days TTL

// ===========================================
// Print initialization complete
// ===========================================
print('FamAI MongoDB initialization complete!');
print('Created collections: users, contacts, events, tasks, messages, interactions, style_profiles, whatsapp_instances, business_profiles, business_products, business_orders, user_settings, event_reminders, digests, scheduled_tasks, ai_conversations, notifications');
