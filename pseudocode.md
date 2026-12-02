# Wedding journey pseudocode

## Shared scroll and rendering

```pseudocode
ON layout_ready OR viewport_resized
    sections ← measure_chapter_bounds()
    camera_path ← build_camera_path(sections)

FUNCTION rail_position(scroll_y)
    IF scroll_y < sections.first.start
        RETURN map_range(scroll_y, 0, sections.first.start, -1, 0)
    END IF

    chapter ← last_section_starting_at_or_before(sections, scroll_y)
    IF chapter.has_sticky_span
        IF scroll_y ≤ chapter.sticky_end
            RETURN chapter.index + map_range(scroll_y, chapter.start, chapter.sticky_end, 0, 0.9)
        END IF
        RETURN chapter.index + map_range(scroll_y, chapter.sticky_end, chapter.end, 0.9, 1)
    END IF
    RETURN chapter.index + map_range(scroll_y, chapter.start, chapter.end, 0, 1)
END FUNCTION

ON frame(delta)
    progress ← rail_position(document_scroll)
    pose ← sample(camera_path, progress, viewport_aspect)
    camera ← damp_toward(camera, pose, delta)
    lighting ← interpolate_daylight(progress)
    update_chapter_visibility(progress)
    update_active_interactions(progress, pointer_state)
    update_text_cues(progress)

ON chapter_selected(chapter)
    scroll_to(document_offset_for(chapter))

ON first_guest_gesture
    unlock_audio()
    apply_mute_preference()
```

## 1. Lantern opening

```pseudocode
phase ← LOADING

ON page_load
    start_sky_lanterns_and_title()
    queue_temple_assets()
    start_readiness_timeout()

ON intro_scene_ready
    show_invitation_date_and_city()
    intro_started_at ← clock()

ON readiness_changed OR timer_elapsed
    opening_played ← intro_scene_ready AND clock() - intro_started_at ≥ minimum_intro_duration
    IF phase = LOADING AND ((opening_played AND temple_ready) OR readiness_timeout_elapsed)
        phase ← REVEALING
        begin_haze_transition()
    END IF

ON haze_transition_complete
    IF phase = REVEALING
        phase ← EXPLORING
        unlock_scroll()
        enable_entrance_link()
    END IF
```

## 2. Gopuram arrival

```pseudocode
FUNCTION gopuram_arrival(progress, aspect_ratio)
    descent ← limit(progress + 1, 0, 1)
    pose ← interpolate(cloud_pose, temple_entrance_pose, ease(descent))
    pose ← apply_portrait_offset(pose, aspect_ratio)
    set_temple_visibility(temple_ready AND phase ≠ LOADING)
    set_title_visibility(title_range_contains(progress))
    set_invitation_cue_visibility(descent = 1)
    RETURN pose
END FUNCTION
```

## 3. Gopuram ascent

```pseudocode
ON gopuram_ascent_frame(chapter_progress)
    p ← limit(chapter_progress, 0, 1)
    pose ← sample_keyframes([approach, upper_tiers, doorway], p)
    ease_camera_toward(pose)

    FOR EACH line IN ascent_copy
        line.visible ← line.start ≤ p AND p ≤ line.end
    END FOR
```

## 4. The Threshold

```pseudocode
kolam_order ← bake_stroke_order(kolam_path)
trace_progress ← 0

ON threshold_frame(p, pointer)
    scroll_reveal ← sample(kolam_scroll_curve, p)
    current_reveal ← max(scroll_reveal, trace_progress)

    IF pointer_traces_active_stroke(pointer, kolam_path, current_reveal)
        trace_progress ← limit(current_reveal + trace_step, 0, 1)
    ELSE IF floor_tapped(pointer)
        trace_progress ← limit(current_reveal + tap_step, 0, 1)
    END IF

    reveal_strokes(kolam_order, max(scroll_reveal, trace_progress))
    set_door_angle(sample(door_opening_curve, p))

ON bell_hit(bell)
    add_swing_impulse(bell)
    play_chime_if_enabled(bell.note)
```

## 5. The Pillar Hall, palm leaves and family scrolls

```pseudocode
ON hall_frame(p, pointer)
    aim_warm_light(pointer)
    set_palm_leaf_opening(sample(leaf_opening_curve, p))

    FOR EACH aisle_lamp IN lamps
        aisle_lamp.lit ← p ≥ aisle_lamp.light_at
    END FOR

    FOR EACH scroll IN family_scrolls
        base ← sample(scroll.unfurl_curve, p)
        IF dragged_down(scroll, pointer)
            scroll.gesture_progress ← limit(scroll.gesture_progress + drag_amount(pointer), 0, 1)
        ELSE IF tapped(scroll, pointer)
            scroll.gesture_progress ← limit(scroll.gesture_progress + tap_step, 0, 1)
        END IF
        unfurl(scroll, max(base, scroll.gesture_progress))
    END FOR
```

## 6. Our Story

```pseudocode
ON story_frame(p)
    display_position ← sample(moment_timeline_with_holds, p)
    current_moment ← round(display_position)
    center_timeline_at(display_position)
    draw_kolam_timeline(p)

ON photo_frame_dragged(photo, offset)
    move_frame_with_pointer(photo, offset)

ON photo_frame_released(photo)
    spring_frame_back(photo)

ON photo_frame_tapped(photo)
    open_gallery_at(photo)

ON view_photographs
    open_gallery_at(story[current_moment].photos.first)

PROCEDURE open_gallery_at(photo)
    previous_focus ← focused_element()
    pause_page_scroll()
    display_gallery(photo)
    focus_close_button()
END PROCEDURE

ON gallery_navigation(direction)
    active_photo ← wrap(active_photo + direction, total_photos)

ON gallery_closed OR escape_pressed_in_gallery
    dismiss_gallery()
    resume_page_scroll()
    restore_focus(previous_focus)
```

## 7. Muhurtham

```pseudocode
lit_wicks ← empty_set

ON lamp_frame(p, pointer)
    wick ← hit_test_wick(pointer)
    IF wick exists
        light_wick(wick)
    ELSE IF touch_tapped(pointer) OR scheduled_auto_light_due(p)
        next_wick ← first_unlit_wick()
        IF next_wick exists
            light_wick(next_wick)
        END IF
    END IF

PROCEDURE light_wick(wick)
    IF wick IN lit_wicks
        RETURN
    END IF

    add wick TO lit_wicks
    ignite_flame(wick)
    reveal_medallion(size(lit_wicks))
    IF size(lit_wicks) = 5
        show_countdown_and_calendar()
    END IF
END PROCEDURE

ON revealed_medallion_selected(medallion)
    toggle_medallion_face(medallion)

ON countdown_tick
    remaining ← max(0, ceremony.start_instant - current_instant)
    display_countdown(split_into_days_hours_minutes_seconds(remaining))

ON calendar_action(format)
    deliver_calendar_entry(format, ceremony.start, ceremony.end, ceremony.location)
```

## 8. The Celebrations

```pseudocode
FOR EACH event IN wedding_schedule
    make_card(
        front = [event.photo, event.meaning, event.schedule],
        back = [event.venue, event.dress_code, event.swatches]
    )
END FOR

ON card_activated(card)
    card.flipped ← NOT card.flipped
    show_card_face(card, card.flipped)

ON mouse_moved_over_card(card, pointer)
    set_card_tilt(card, pointer_offset_from_center(pointer, card))

ON mouse_left_card(card)
    reset_card_tilt(card)

ON card_focused OR card_hovered OR visible_card_changed
    card ← active_card_in_view()
    IF card exists
        blend_courtyard_tint(card.tint)
    END IF
```

## 9. The Venue

```pseudocode
rotation ← 0

ON venue_drag_started(pointer)
    drag ← { id: pointer.id, start_x: pointer.x, start_angle: rotation }

ON venue_drag_moved(pointer)
    IF drag exists AND pointer.id = drag.id
        rotation ← drag.start_angle + (pointer.x - drag.start_x) × sensitivity
    END IF

ON venue_drag_ended OR venue_drag_cancelled
    drag ← NONE

ON rotate_button_activated(direction)
    rotation ← rotation + direction × rotation_step

ON venue_frame(delta)
    model.angle ← damp_toward(model.angle, rotation, delta)

ON venue_action_selected(action)
    OPEN venue_links[action]
```

## 10. The Feast

```pseudocode
served_count ← 0

ON leaf_tapped OR serve_button_activated
    IF served_count < size(ordered_menu)
        dish ← ordered_menu[served_count]
        place_dish(dish, dish.leaf_position)
        announce(dish.name, dish.description)
        served_count ← served_count + 1
    END IF

    IF served_count = size(ordered_menu)
        show_clear_leaf_button()
    END IF

ON clear_leaf
    remove_served_dishes()
    served_count ← 0
    show_serve_button()
```

## 11. Your Reply

```pseudocode
ON invite_loaded(guest_name)
    IF reply.name is empty
        reply.name ← guest_name
    END IF

ON seal_pressed
    IF reply.name is empty
        focus_name_field()
    ELSE IF status ≠ SENDING
        hold_started_at ← clock()
    END IF

ON seal_released_early OR pointer_cancelled
    hold_started_at ← NONE

ON hold_threshold_reached OR seal_activated_from_keyboard
    submit_reply()

PROCEDURE submit_reply()
    IF status = SENDING
        RETURN
    END IF
    IF reply.name is empty
        focus_name_field()
        RETURN
    END IF

    payload ← copy(reply)
    IF payload.attending = FALSE
        payload.guest_count ← 0
        payload.events ← empty_list
    END IF

    status ← SENDING
    result ← send_to_reply_endpoint(payload)
    IF result.accepted
        status ← CONFIRMED
        play_seal_effect()
    ELSE
        status ← RETRY
    END IF
END PROCEDURE

ON server_receives_reply(payload)
    record ← validate_and_bound_fields(payload)
    IF record.invalid
        RETURN rejected
    END IF

    delivered ← forward_to_configured_destination(record)
    IF NOT delivered
        save_reply_to_store(record)
    END IF
    RETURN accepted
```

## 12. Shower Your Blessings

```pseudocode
pending_count ← 0

ON page_load
    shared_count, lamps ← fetch_public_blessings()

ON shower_gesture(pointer)
    emit_rice_and_petals(pointer.position)
    shared_count ← shared_count + 1
    pending_count ← pending_count + 1
    schedule_flush_if_needed()

ON flush_timer
    IF pending_count > 0
        added ← pending_count
        pending_count ← 0
        result ← post_blessing_increment(added)
        IF result.accepted
            shared_count ← max(shared_count, result.count)
        END IF
    END IF

ON written_blessing_submitted(message)
    message ← trim(message)
    IF message is empty
        RETURN
    END IF
    add_floating_lamp(message)
    post_written_blessing(message)

ON server_receives_blessing(increment, message)
    records ← load_blessing_store()
    records.count ← records.count + bound_increment(increment)
    IF cleaned(message) exists
        append_new_lamp(records, cleaned(message))
        records.count ← records.count + 1
    END IF
    save_blessing_store(records)

ON public_blessings_requested
    RETURN { count: shared_count, lamps: recent_lamp_fields([id, text]) }
```

## 13. A Thousand Lamps

```pseudocode
wave_start ← NONE
finished ← FALSE

ON finale_frame(p, elapsed_since_entry, scene_tap)
    IF wave_start = NONE AND (scene_tap OR elapsed_since_entry ≥ delay OR p ≥ auto_start_progress)
        wave_start ← clock()
    END IF
    IF wave_start = NONE
        RETURN
    END IF

    wave_time ← max(clock() - wave_start, scroll_driven_wave_time(p))
    all_lit ← TRUE

    FOR EACH lamp IN courtyard_lamps
        ignition_time ← distance(lamp, first_lamp) / wave_speed
        lamp.lit ← wave_time ≥ ignition_time
        all_lit ← all_lit AND lamp.lit
    END FOR

    IF all_lit AND NOT finished
        finished ← TRUE
        announce_lamp_wave_complete()
    END IF
    set_closing_lines_visible(p ≥ closing_start)

ON return_to_beginning_activated
    scroll_to(document_offset_for(gopuram))
```

## Scene loading and mobile performance

```pseudocode
ON chapter_range_checked(chapter, progress)
    IF approaching(chapter, progress) AND NOT chapter.mounted
        mount_hidden(chapter)
        warm_shaders_and_textures_in_batches(chapter)
    END IF

    IF chapter.mounted
        should_show ← in_visible_range(chapter, progress)
        IF should_show AND NOT chapter.visible
            request_static_shadow_refresh()
        END IF
        chapter.visible ← should_show
        IF outside_retention_range(chapter, progress)
            unmount(chapter)
            release_unshared_resources(chapter)
        END IF
    END IF

ON sustained_frame_timing_update(frame_time)
    IF frame_time > slow_frame_budget
        pixel_ratio ← max(device_floor, pixel_ratio - quality_step)
    ELSE IF frame_time < recovery_budget
        pixel_ratio ← min(device_ceiling, pixel_ratio + quality_step)
    END IF
```
