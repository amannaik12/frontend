import cv2
import mediapipe as mp
import numpy as np
import pyttsx3
import threading
import time
import queue
import os
import subprocess
import winsound

# Initialize Mediapipe + TTS
mp_drawing = mp.solutions.drawing_utils
mp_pose = mp.solutions.pose

# Shared variables
# Use a queue and event for thread-safe communication and graceful shutdown
DEBUG = True if os.environ.get('CURLS_DEBUG', '1') == '1' else False
# Optionally choose backend: 'pyttsx3' (default) or 'powershell'
TTS_BACKEND = os.environ.get('CURLS_TTS', ('powershell' if os.name == 'nt' else 'pyttsx3'))
# If set, repeat the same message after this many seconds even if unchanged.
# Set to 0 to always repeat every time a message is queued.
try:
    REPEAT_SECONDS = float(os.environ.get('CURLS_REPEAT_SECONDS', ''))
except Exception:
    REPEAT_SECONDS = None

feedback_queue = queue.Queue(maxsize=6)
stop_event = threading.Event()

def speak_loop():
    """Continuously reads feedback messages from a queue and speaks them.

    The TTS engine is initialized inside the thread to avoid cross-thread
    issues on some platforms. Duplicate consecutive messages are skipped.
    """
    if DEBUG:
        print("[speak_loop] starting speak thread, initializing engine")
    # Initialize engine in this thread (pyttsx3) if requested
    engine_local = None
    if TTS_BACKEND == 'pyttsx3':
        try:
            engine_local = pyttsx3.init()
            engine_local.setProperty('rate', 170)
        except Exception:
            engine_local = None
            if DEBUG:
                print('[speak_loop] pyttsx3 init failed, will try PowerShell fallback')
    # Ensure volume is max (0.0 to 1.0)
    try:
        engine_local.setProperty('volume', 1.0)
    except Exception:
        pass

    # Print available voices for diagnostics
    try:
        voices = engine_local.getProperty('voices')
        if DEBUG:
            print(f"[speak_loop] voices found: {len(voices)}")
            for i, v in enumerate(voices):
                # voice object may contain id, name, languages
                print(f"[speak_loop] voice[{i}]: id={getattr(v, 'id', None)} name={getattr(v, 'name', None)} languages={getattr(v, 'languages', None)}")
        # Try to set a specific voice if available (prefer first)
        if voices:
            try:
                engine_local.setProperty('voice', voices[0].id)
            except Exception:
                pass
    except Exception:
        if DEBUG:
            print('[speak_loop] failed to query voices')

    using_powershell = engine_local is None
    if using_powershell and DEBUG:
        print('[speak_loop] using PowerShell TTS backend')
    last_spoken = None
    last_spoken_time = 0.0
    # minimum seconds between actual speak calls (prevent rapid-fire calls)
    try:
        MIN_SPEAK_INTERVAL = float(os.environ.get('CURLS_MIN_SPEAK_INTERVAL', '0.8'))
    except Exception:
        MIN_SPEAK_INTERVAL = 0.8
    last_spoken_time = 0.0

    while not stop_event.is_set():
        try:
            # wait up to 1.5s for a new message
            text = feedback_queue.get(timeout=1.5)
        except queue.Empty:
            continue

        if not text:
            continue

        # Skip repeated messages unless REPEAT_SECONDS permits repeating
        now = time.time()
        if text == last_spoken and REPEAT_SECONDS is not None:
            if (now - last_spoken_time) < REPEAT_SECONDS:
                continue
        elif text == last_spoken and REPEAT_SECONDS is None:
            # default: skip exact duplicates
            continue

        try:
            if DEBUG:
                print(f"[speak_loop] speaking: {text}")
            # enforce minimum interval between spoken phrases
            now = time.time()
            if (now - last_spoken_time) < MIN_SPEAK_INTERVAL:
                if DEBUG:
                    print('[speak_loop] skipping speak due to min interval')
                continue

            # small beep to confirm audio path
            try:
                winsound.Beep(700, 50)
            except Exception:
                pass

            if not using_powershell:
                engine_local.say(text)
                engine_local.runAndWait()
            else:
                # Use PowerShell System.Speech to speak synchronously
                safe = text.replace("'", "''")
                cmd = [
                    'powershell', '-Command',
                    "Add-Type -AssemblyName System.Speech; $s=(New-Object System.Speech.Synthesis.SpeechSynthesizer); $s.Rate=0; $s.Volume=100; $s.Speak(\'" + safe + "\')"
                ]
                try:
                    subprocess.run(cmd, check=False, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
                except Exception:
                    if DEBUG:
                        print('[speak_loop] PowerShell TTS failed')
        except Exception:
            # Best-effort: if TTS fails, don't crash the thread
            pass

        last_spoken = text
        last_spoken_time = time.time()
    last_spoken_time = now

    try:
        engine_local.stop()
    except Exception:
        pass

def calculate_angle(a, b, c):
    a, b, c = np.array(a), np.array(b), np.array(c)
    radians = np.arctan2(c[1]-b[1], c[0]-b[0]) - np.arctan2(a[1]-b[1], a[0]-b[0])
    angle = np.abs(radians*180.0/np.pi)
    if angle > 180.0:
        angle = 360-angle
    return angle

# Start webcam
cap = cv2.VideoCapture(0)

# Start speaking thread
voice_thread = threading.Thread(target=speak_loop, daemon=True)
voice_thread.start()
if DEBUG:
    print("[main] speak thread started")
# enqueue an initial message so the user can hear the engine is working
try:
    feedback_queue.put_nowait("Starting voice feedback")
    if DEBUG:
        print("[main] queued initial startup feedback")
except Exception:
    pass


# Rep counters and stages for each arm
right_counter, left_counter = 0, 0
right_stage, left_stage = None, None
# Which arm is currently active: 'right' or 'left'
active_arm = 'right'

# Track last queued feedback to avoid excessive repeats
last_queued = None
last_queued_time = 0.0

# Previous angles/timestamps for speed estimation
right_prev_angle = None
left_prev_angle = None
right_prev_time = time.time()
left_prev_time = time.time()

# Feedback tuning
SPEED_FAST = 120.0
SPEED_SLOW = 25.0
WRIST_ALIGNMENT_THRESHOLD = 0.12
SHRUG_THRESHOLD = 0.02
EXTENDED_THRESHOLD = 175.0

# Accumulators for speed averaging per set
right_speed_accum = 0.0
right_speed_count = 0
left_speed_accum = 0.0
left_speed_count = 0

# Track previous shoulder Y to detect shrugging
right_prev_shoulder_y = None
left_prev_shoulder_y = None

# posture/status messages will only be queued this often (seconds)
try:
    POSTURE_SPEAK_INTERVAL = float(os.environ.get('CURLS_POSTURE_INTERVAL', '2.0'))
except Exception:
    POSTURE_SPEAK_INTERVAL = 2.0
posture_last_time = 0.0

try:
    with mp_pose.Pose(min_detection_confidence=0.7, min_tracking_confidence=0.7) as pose:
        while cap.isOpened():
            ret, frame = cap.read()
            if not ret:
                break

            # Convert to RGB for Mediapipe
            image = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
            image.flags.writeable = False
            try:
                results = pose.process(image)
            except Exception:
                # If mediapipe has intermittent internal errors, skip this frame
                results = None
            image.flags.writeable = True
            image = cv2.cvtColor(image, cv2.COLOR_RGB2BGR)

            # Default feedback for this frame
            frame_feedback = None

            try:
                if results and results.pose_landmarks:
                    landmarks = results.pose_landmarks.landmark


                    h, w = image.shape[:2]
                    # Get right arm keypoints
                    r_shoulder = [landmarks[mp_pose.PoseLandmark.RIGHT_SHOULDER.value].x,
                                  landmarks[mp_pose.PoseLandmark.RIGHT_SHOULDER.value].y]
                    r_elbow = [landmarks[mp_pose.PoseLandmark.RIGHT_ELBOW.value].x,
                               landmarks[mp_pose.PoseLandmark.RIGHT_ELBOW.value].y]
                    r_wrist = [landmarks[mp_pose.PoseLandmark.RIGHT_WRIST.value].x,
                               landmarks[mp_pose.PoseLandmark.RIGHT_WRIST.value].y]
                    # Get left arm keypoints
                    l_shoulder = [landmarks[mp_pose.PoseLandmark.LEFT_SHOULDER.value].x,
                                  landmarks[mp_pose.PoseLandmark.LEFT_SHOULDER.value].y]
                    l_elbow = [landmarks[mp_pose.PoseLandmark.LEFT_ELBOW.value].x,
                               landmarks[mp_pose.PoseLandmark.LEFT_ELBOW.value].y]
                    l_wrist = [landmarks[mp_pose.PoseLandmark.LEFT_WRIST.value].x,
                               landmarks[mp_pose.PoseLandmark.LEFT_WRIST.value].y]

                    # Calculate angles
                    r_angle = calculate_angle(r_shoulder, r_elbow, r_wrist)
                    l_angle = calculate_angle(l_shoulder, l_elbow, l_wrist)

                    # Display angles near elbows
                    r_elbow_px = tuple(np.multiply(r_elbow, [w, h]).astype(int))
                    l_elbow_px = tuple(np.multiply(l_elbow, [w, h]).astype(int))
                    cv2.putText(image, str(int(r_angle)), r_elbow_px,
                                cv2.FONT_HERSHEY_SIMPLEX, 0.7, (255, 255, 255), 2, cv2.LINE_AA)
                    cv2.putText(image, str(int(l_angle)), l_elbow_px,
                                cv2.FONT_HERSHEY_SIMPLEX, 0.7, (255, 255, 255), 2, cv2.LINE_AA)

                    # Estimate movement speed (degrees/sec) using previous angle & time
                    now_t = time.time()
                    r_speed = None
                    l_speed = None
                    try:
                        if right_prev_angle is not None:
                            dt = now_t - right_prev_time
                            if dt > 0.01:
                                r_speed = abs(right_prev_angle - r_angle) / dt
                    except Exception:
                        r_speed = None
                    try:
                        if left_prev_angle is not None:
                            dt2 = now_t - left_prev_time
                            if dt2 > 0.01:
                                l_speed = abs(left_prev_angle - l_angle) / dt2
                    except Exception:
                        l_speed = None

                    # accumulate speeds for average when in motion
                    try:
                        if r_speed is not None and r_speed > 0:
                            right_speed_accum += r_speed
                            right_speed_count += 1
                    except Exception:
                        pass
                    try:
                        if l_speed is not None and l_speed > 0:
                            left_speed_accum += l_speed
                            left_speed_count += 1
                    except Exception:
                        pass

                    # detect shoulder shrugging (small normalized Y increase = shoulder raises)
                    shrug_msg = ''
                    try:
                        if right_prev_shoulder_y is not None:
                            dy_r = right_prev_shoulder_y - r_shoulder[1]
                            if dy_r > SHRUG_THRESHOLD and active_arm == 'right':
                                shrug_msg = 'Avoid shrugging your shoulder.'
                        if left_prev_shoulder_y is not None:
                            dy_l = left_prev_shoulder_y - l_shoulder[1]
                            if dy_l > SHRUG_THRESHOLD and active_arm == 'left':
                                if shrug_msg:
                                    shrug_msg += ' Also avoid shrugging the other shoulder.'
                                else:
                                    shrug_msg = 'Avoid shrugging your shoulder.'
                    except Exception:
                        shrug_msg = ''

                    # Only one arm is active at a time; produce richer feedback
                    frame_feedback = None
                    if active_arm == 'right':
                        # require a strong full extension before counting next rep
                        if r_angle >= EXTENDED_THRESHOLD:
                            right_stage = 'down'
                            frame_feedback = 'Right arm fully extended'
                        elif 150 < r_angle < EXTENDED_THRESHOLD:
                            # near full but not enough
                            frame_feedback = f'Extend fully to at least {int(EXTENDED_THRESHOLD)}° before next rep'
                        elif 110 < r_angle <= 150:
                            frame_feedback = 'Right arm start curling more'
                        elif 60 < r_angle <= 110:
                            frame_feedback = 'Right arm good, keep elbow steady'
                        elif 30 < r_angle <= 60:
                            frame_feedback = 'Right arm halfway up, keep control'
                        elif 12 < r_angle <= 30:
                            frame_feedback = 'Right arm almost at top, squeeze your bicep'
                        elif r_angle <= 12 and right_stage == 'down':
                            # rep completed
                            right_counter += 1
                            right_stage = 'up'
                            # speed message
                            if r_speed is None:
                                speed_msg = ''
                            elif r_speed > SPEED_FAST:
                                speed_msg = 'Too fast — slow down and control the movement.'
                            elif r_speed < SPEED_SLOW:
                                speed_msg = 'Nice controlled rep.'
                            else:
                                speed_msg = 'Good pace.'
                            # wrist alignment
                            try:
                                r_wrist_align = abs(r_wrist[0] - r_elbow[0])
                                if r_wrist_align > WRIST_ALIGNMENT_THRESHOLD:
                                    wrist_msg = 'Keep your wrist aligned with your elbow.'
                                else:
                                    wrist_msg = 'Wrist alignment good.'
                            except Exception:
                                wrist_msg = ''
                            # countdown
                            remaining = 10 - right_counter
                            countdown = f'{remaining} reps to go' if 0 < remaining <= 3 else ''
                            # breathing cue + shrug guidance
                            breathe_msg = 'Exhale on the lift and squeeze.'
                            extra_recs = []
                            if shrug_msg:
                                extra_recs.append(shrug_msg)
                            frame_feedback = f'Right arm rep {right_counter} completed. {speed_msg} {wrist_msg} {breathe_msg} {countdown} {' '.join(extra_recs)}'.strip()
                        else:
                            # if we just completed a rep but arm not re-extended, remind to extend
                            if right_stage == 'up' and r_angle < EXTENDED_THRESHOLD:
                                frame_feedback = f'Extend right arm fully (≥{int(EXTENDED_THRESHOLD)}°) before next rep'
                            else:
                                frame_feedback = 'Right arm keep moving smoothly'

                        # warn if moving too fast in motion
                        if r_speed is not None and r_speed > SPEED_FAST and frame_feedback == 'Right arm keep moving smoothly':
                            frame_feedback = 'Right arm moving too fast — slow down'

                        # switch when set complete
                        if right_counter >= 10:
                            # summarize right set
                            avg_speed = None
                            try:
                                if right_speed_count > 0:
                                    avg_speed = right_speed_accum / right_speed_count
                            except Exception:
                                avg_speed = None
                            summary = 'Right set complete.'
                            if avg_speed is not None:
                                if avg_speed > SPEED_FAST:
                                    summary += ' Overall tempo was fast — consider a lighter weight or slower tempo.'
                                elif avg_speed < SPEED_SLOW:
                                    summary += ' Good controlled tempo overall.'
                                else:
                                    summary += ' Good tempo overall.'
                            summary += ' Start left arm now.'
                            frame_feedback = summary
                            # reset left arm trackers for the new set
                            left_stage = None
                            left_prev_angle = None
                            left_prev_time = time.time()
                            # reset right accumulators
                            right_speed_accum = 0.0
                            right_speed_count = 0
                    elif active_arm == 'left':
                        if l_angle >= EXTENDED_THRESHOLD:
                            left_stage = 'down'
                            frame_feedback = 'Left arm fully extended'
                        elif 150 < l_angle < EXTENDED_THRESHOLD:
                            frame_feedback = f'Extend fully to at least {int(EXTENDED_THRESHOLD)}° before next rep'
                        elif 110 < l_angle <= 150:
                            frame_feedback = 'Left arm start curling more'
                        elif 60 < l_angle <= 110:
                            frame_feedback = 'Left arm good, keep elbow steady'
                        elif 30 < l_angle <= 60:
                            frame_feedback = 'Left arm halfway up, keep control'
                        elif 12 < l_angle <= 30:
                            frame_feedback = 'Left arm almost at top, squeeze your bicep'
                        elif l_angle <= 12 and left_stage == 'down':
                            left_counter += 1
                            left_stage = 'up'
                            if l_speed is None:
                                speed_msg = ''
                            elif l_speed > SPEED_FAST:
                                speed_msg = 'Too fast — slow down and control the movement.'
                            elif l_speed < SPEED_SLOW:
                                speed_msg = 'Nice controlled rep.'
                            else:
                                speed_msg = 'Good pace.'
                            try:
                                l_wrist_align = abs(l_wrist[0] - l_elbow[0])
                                if l_wrist_align > WRIST_ALIGNMENT_THRESHOLD:
                                    wrist_msg = 'Keep your wrist aligned with your elbow.'
                                else:
                                    wrist_msg = 'Wrist alignment good.'
                            except Exception:
                                wrist_msg = ''
                            remaining = 10 - left_counter
                            countdown = f'{remaining} reps to go' if 0 < remaining <= 3 else ''
                            breathe_msg = 'Exhale on the lift and squeeze.'
                            extra_recs = []
                            if shrug_msg:
                                extra_recs.append(shrug_msg)
                            frame_feedback = f'Left arm rep {left_counter} completed. {speed_msg} {wrist_msg} {breathe_msg} {countdown} {' '.join(extra_recs)}'.strip()
                        else:
                            if left_stage == 'up' and l_angle < EXTENDED_THRESHOLD:
                                frame_feedback = f'Extend left arm fully (≥{int(EXTENDED_THRESHOLD)}°) before next rep'
                            else:
                                frame_feedback = 'Left arm keep moving smoothly'

                        if l_speed is not None and l_speed > SPEED_FAST and frame_feedback == 'Left arm keep moving smoothly':
                            frame_feedback = 'Left arm moving too fast — slow down'

                        if left_counter >= 10:
                            # summarize left set and final message (user requested phrasing)
                            avg_speed_l = None
                            try:
                                if left_speed_count > 0:
                                    avg_speed_l = left_speed_accum / left_speed_count
                            except Exception:
                                avg_speed_l = None
                            summary_l = "Left set complete. Done with the left hand now ryt"
                            if avg_speed_l is not None:
                                if avg_speed_l > SPEED_FAST:
                                    summary_l += ' — Your tempo was fast; slow down and focus on form.'
                                elif avg_speed_l < SPEED_SLOW:
                                    summary_l += ' — Nice controlled set.'
                                else:
                                    summary_l += ' — Good tempo.'
                            summary_l += ' Final tip: keep your back straight and breathe properly.'
                            frame_feedback = summary_l
                            # reset left accumulators
                            left_speed_accum = 0.0
                            left_speed_count = 0

                    # update previous angle/time trackers for speed calc
                    try:
                        right_prev_angle = r_angle
                        right_prev_time = now_t
                    except Exception:
                        pass
                    try:
                        left_prev_angle = l_angle
                        left_prev_time = now_t
                    except Exception:
                        pass
                    # update previous shoulder y positions for shrug detection
                    try:
                        right_prev_shoulder_y = r_shoulder[1]
                    except Exception:
                        pass
                    try:
                        left_prev_shoulder_y = l_shoulder[1]
                    except Exception:
                        pass

            except Exception:
                # Ignore problems with landmarks for a frame
                pass

            # If there's frame_feedback and it's different from the last queued item,
            # put it in the queue (non-blocking). This keeps the queue fresh.
            try:
                if frame_feedback:
                    now = time.time()
                    # Always speak rep completion immediately
                    if frame_feedback == 'Rep completed, good job':
                        should_queue = True
                    else:
                        # For posture/status messages, only queue occasionally
                        should_queue = (now - posture_last_time) >= POSTURE_SPEAK_INTERVAL

                    if should_queue:
                        # only queue if different from last queued or sufficient time passed
                        if frame_feedback != last_queued or (now - last_queued_time) > 0.7:
                            # if queue full drop the oldest to keep fresh
                            if feedback_queue.full():
                                try:
                                    _ = feedback_queue.get_nowait()
                                except Exception:
                                    pass
                            try:
                                feedback_queue.put_nowait(frame_feedback)
                                last_queued = frame_feedback
                                last_queued_time = now
                                if frame_feedback != 'Rep completed, good job':
                                    posture_last_time = now
                            except Exception:
                                pass
            except Exception:
                pass


            # Draw pose landmarks if available
            if results and results.pose_landmarks:
                mp_drawing.draw_landmarks(image, results.pose_landmarks, mp_pose.POSE_CONNECTIONS)

            # Overlay text for both arms
            cv2.putText(image, f"Right Reps: {right_counter}", (10, 50),
                        cv2.FONT_HERSHEY_SIMPLEX, 1, (0,255,0), 2, cv2.LINE_AA)
            cv2.putText(image, f"Left Reps: {left_counter}", (10, 90),
                        cv2.FONT_HERSHEY_SIMPLEX, 1, (0,128,255), 2, cv2.LINE_AA)
            cv2.putText(image, f"Active: {active_arm.title()} Arm", (10, 130),
                        cv2.FONT_HERSHEY_SIMPLEX, 0.8, (255,0,255), 2, cv2.LINE_AA)

            # Peek latest queued feedback for display purposes (not removing it)
            latest_feedback = None
            try:
                # Non-destructive: create a copy of queue's contents safely
                if not feedback_queue.empty():
                    # Get all items, keep last, then put them back
                    items = []
                    while True:
                        try:
                            items.append(feedback_queue.get_nowait())
                        except Exception:
                            break
                    if items:
                        latest_feedback = items[-1]
                    # restore
                    for it in items:
                        try:
                            feedback_queue.put_nowait(it)
                        except Exception:
                            pass
            except Exception:
                latest_feedback = None

            if latest_feedback:
                disp_feedback = latest_feedback
            else:
                disp_feedback = ""

            cv2.putText(image, f"Feedback: {disp_feedback}", (10, 170),
                        cv2.FONT_HERSHEY_SIMPLEX, 0.8, (0,255,255), 2, cv2.LINE_AA)

            cv2.imshow('Continuous Exercise Feedback', image)

            if cv2.waitKey(10) & 0xFF == ord('q'):
                break
except KeyboardInterrupt:
    # Allow clean exit on Ctrl+C
    pass
finally:
    # Signal speak thread to stop and wait a bit
    stop_event.set()
    try:
        voice_thread.join(timeout=2.0)
    except Exception:
        pass
    cap.release()
    cv2.destroyAllWindows()