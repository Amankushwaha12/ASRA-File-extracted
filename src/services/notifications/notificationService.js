"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.notificationService = exports.NotificationService = void 0;
class NotificationService {
    init(behaviour) {
        this.behaviour = behaviour;
    }
    getCount() {
        return this.behaviour.getCount();
    }
    getNotificationList() {
        return this.behaviour.getNotificationList();
    }
    save(notification, action) {
        return this.behaviour.save(notification, action);
    }
    get onSessionDataChange() {
        return this.behaviour.onSessionDataChange;
    }
}
exports.NotificationService = NotificationService;
exports.notificationService = new NotificationService();
