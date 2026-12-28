using UnityEngine;

namespace GandhidhamMetro
{
    /// <summary>
    /// Physics-friendly Red Thar ROXX & On-Foot Player Controller with GTA-style orbit camera
    /// and F-key enter/exit support.
    /// </summary>
    public class TharRoxxVehicleController : MonoBehaviour
    {
        [Header("Vehicle Tuning")]
        public float maxSpeed = 34f;
        public float acceleration = 22f;
        public float brakeDecel = 36f;
        public float turnSpeed = 88f;
        public float boostMultiplier = 1.35f;

        [Header("Camera Rig")]
        public float camDistance = 10.5f;
        public float camHeight = 3.2f;
        public float mouseSensitivity = 2.4f;

        [Header("Runtime State")]
        public bool inVehicle = true;
        public Transform driverFootAvatar;

        private float currentSpeed;
        private float yaw;
        private float pitch = 11f;
        private Transform camTransform;

        public float CurrentSpeedKmh => Mathf.Abs(currentSpeed) * 3.6f;

        private void Start()
        {
            yaw = transform.eulerAngles.y;
            if (Camera.main != null)
                camTransform = Camera.main.transform;
        }

        private void Update()
        {
            if (Input.GetKeyDown(KeyCode.F))
            {
                ToggleVehicle();
            }

            float v = Input.GetAxis("Vertical");
            float h = Input.GetAxis("Horizontal");
            bool boost = Input.GetKey(KeyCode.LeftShift) || Input.GetKey(KeyCode.RightShift);
            bool brake = Input.GetKey(KeyCode.Space);

            if (inVehicle)
            {
                float targetMax = maxSpeed * (boost ? boostMultiplier : 1f);
                if (brake)
                {
                    currentSpeed = Mathf.MoveTowards(currentSpeed, 0f, brakeDecel * Time.deltaTime);
                }
                else if (Mathf.Abs(v) > 0.05f)
                {
                    currentSpeed = Mathf.MoveTowards(currentSpeed, v * targetMax, acceleration * Time.deltaTime);
                }
                else
                {
                    currentSpeed = Mathf.MoveTowards(currentSpeed, 0f, 10f * Time.deltaTime);
                }

                if (Mathf.Abs(currentSpeed) > 0.4f)
                {
                    float steerDir = currentSpeed >= 0f ? 1f : -1f;
                    float steerFactor = Mathf.Clamp01(Mathf.Abs(currentSpeed) / 10f);
                    transform.Rotate(0f, h * turnSpeed * steerDir * steerFactor * Time.deltaTime, 0f);
                }

                Vector3 nextPos = transform.position + transform.forward * (currentSpeed * Time.deltaTime);
                nextPos.x = Mathf.Clamp(nextPos.x, 40f, 2840f);
                nextPos.z = Mathf.Clamp(nextPos.z, 40f, 1580f);
                nextPos.y = SampleGroundHeight(nextPos.x, nextPos.z);
                transform.position = nextPos;
            }
            else if (driverFootAvatar != null)
            {
                float walkSpeed = boost ? 11f : 6f;
                Vector3 move = (driverFootAvatar.forward * v + driverFootAvatar.right * h);
                if (move.sqrMagnitude > 0.01f)
                {
                    move.Normalize();
                    Vector3 p = driverFootAvatar.position + move * (walkSpeed * Time.deltaTime);
                    p.y = SampleGroundHeight(p.x, p.z);
                    driverFootAvatar.position = p;
                    driverFootAvatar.rotation = Quaternion.Slerp(driverFootAvatar.rotation, Quaternion.LookRotation(move), Time.deltaTime * 10f);
                }
            }

            UpdateCamera(v);
        }

        public void TeleportTo(Vector3 worldPos)
        {
            worldPos.y = SampleGroundHeight(worldPos.x, worldPos.z);
            currentSpeed = 0f;
            if (inVehicle)
                transform.position = worldPos;
            else if (driverFootAvatar != null)
                driverFootAvatar.position = worldPos;
        }

        private void ToggleVehicle()
        {
            if (driverFootAvatar == null) return;
            inVehicle = !inVehicle;
            currentSpeed = 0f;
            if (inVehicle)
            {
                driverFootAvatar.gameObject.SetActive(false);
            }
            else
            {
                Vector3 exitPos = transform.position - transform.right * 2.6f;
                exitPos.y = SampleGroundHeight(exitPos.x, exitPos.z);
                driverFootAvatar.position = exitPos;
                driverFootAvatar.gameObject.SetActive(true);
            }
        }

        private void UpdateCamera(float v)
        {
            if (camTransform == null) return;
            Transform target = (inVehicle || driverFootAvatar == null) ? transform : driverFootAvatar;

            if (Input.GetMouseButton(1) || Input.GetMouseButton(0))
            {
                yaw += Input.GetAxis("Mouse X") * mouseSensitivity;
                pitch = Mathf.Clamp(pitch - Input.GetAxis("Mouse Y") * mouseSensitivity, 3f, 55f);
            }
            else if (Mathf.Abs(v) > 0.1f)
            {
                yaw = Mathf.LerpAngle(yaw, target.eulerAngles.y, Time.deltaTime * 4f);
            }

            float scroll = Input.GetAxis("Mouse ScrollWheel");
            if (Mathf.Abs(scroll) > 0.001f)
                camDistance = Mathf.Clamp(camDistance - scroll * 12f, 5f, 42f);

            Quaternion rot = Quaternion.Euler(pitch, yaw, 0f);
            Vector3 desired = target.position + rot * new Vector3(0f, 0f, -camDistance) + Vector3.up * camHeight;
            desired.y = Mathf.Max(SampleGroundHeight(desired.x, desired.z) + 1.4f, desired.y);
            camTransform.position = Vector3.Lerp(camTransform.position, desired, Time.deltaTime * 10f);
            camTransform.LookAt(target.position + target.forward * 10f + Vector3.up * 2.0f);
        }

        private static float SampleGroundHeight(float x, float z)
        {
            Terrain t = Terrain.activeTerrain;
            if (t != null)
            {
                return t.SampleHeight(new Vector3(x, 0f, z)) + t.transform.position.y;
            }
            return 0.5f;
        }
    }
}
