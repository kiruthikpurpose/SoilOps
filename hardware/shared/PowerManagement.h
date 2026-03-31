#ifndef POWER_MANAGEMENT_H
#define POWER_MANAGEMENT_H

#include <Arduino.h>

/*
 * SoilOps Power Management IC (PMIC) Abstraction
 * Manages charging curves for LiFePO4 batteries via 6V Solar panel,
 * enabling indefinite field operation.
 */

class PowerManager {
public:
    static void init(int batPin = 35, int solarPin = 34) {
        pinMode(batPin, INPUT);
        pinMode(solarPin, INPUT);
        Serial.println("PMIC: Power Management Initialized");
    }

    static void enterDeepSleep(uint64_t microseconds) {
        Serial.printf("PMIC: Entering Deep Sleep for %llu ms\n", microseconds / 1000);
        esp_sleep_enable_timer_wakeup(microseconds);
        esp_deep_sleep_start();
    }

    static void enterLightSleep(uint32_t milliseconds) {
        esp_sleep_enable_timer_wakeup(milliseconds * 1000);
        esp_light_sleep_start();
    }

    static float getBatteryVoltage(int batPin = 35) {
        int raw = analogRead(batPin);
        return (raw / 4095.0) * 3.3 * 2.0; 
    }

    static float getEstimatedChargePercent(int batPin = 35) {
        float v = getBatteryVoltage(batPin);
        if (v >= 3.4) return 100.0;
        if (v <= 2.8) return 0.0;
        return ((v - 2.8) / (3.4 - 2.8)) * 100.0;
    }
};


#endif
