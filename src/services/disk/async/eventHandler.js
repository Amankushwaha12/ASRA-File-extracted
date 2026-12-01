"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.RetroactiveEventHandler = exports.EventHandler = void 0;
class EventHandler {
    constructor() {
        this.subscribers = [];
        this.currentListenerID = 0;
    }
    subscribe(callback, options) {
        let key = ++this.currentListenerID;
        this.subscribers.push({ callback: callback, key: key, options: options || { once: false } });
        return key;
    }
    unsubscribeAt(index) {
        if (index >= 0) {
            this.subscribers.splice(index, 1);
        }
    }
    unsubscribe(callback) {
        this.unsubscribeAt(this.subscribers.findIndex(subscriber => subscriber.callback === callback));
    }
    unsubscribeByID(id) {
        this.unsubscribeAt(this.subscribers.findIndex(subscriber => subscriber.key === id));
    }
    unsubscribeAll() {
        this.subscribers = [];
    }
    notify(data) {
        let index = 0;
        while (index < this.subscribers.length) {
            let subscriber = this.subscribers[index];
            subscriber.callback(data);
            if (subscriber.options?.once) {
                this.subscribers.splice(index, 1);
            }
            else {
                ++index;
            }
        }
    }
}
exports.EventHandler = EventHandler;
class RetroactiveEventHandler extends EventHandler {
    constructor() {
        super();
        this.messages = [];
    }
    retroactiveCallbackLast() {
        if (!this.messages || !this.subscribers) {
            return;
        }
        let subscriber = this.subscribers[this.subscribers.length - 1];
        this.messages.forEach(message => subscriber.callback(message));
        if (subscriber.options?.once) {
            this.unsubscribe(subscriber.callback);
        }
    }
    subscribe(callback, options) {
        let key = super.subscribe(callback, options);
        this.retroactiveCallbackLast();
        return key;
    }
    notify(data) {
        super.notify(data);
        this.messages.push(data);
    }
}
exports.RetroactiveEventHandler = RetroactiveEventHandler;
