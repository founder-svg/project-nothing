using UnityEngine;

public class SimpleDriveController : MonoBehaviour
{
    public float moveSpeed = 28f;
    public float sprintMultiplier = 1.65f;
    public float turnSpeed = 95f;
    public float camDistance = 9.5f;
    public float camHeight = 2.8f;
    public float mouseSensitivity = 2.6f;

    private float yaw;
    private float pitch = 8f; // Low GTA-style horizon view showing buildings & arch ahead
    private Transform camTransform;

    void Start()
    {
        yaw = transform.eulerAngles.y;
        if (Camera.main != null)
            camTransform = Camera.main.transform;
    }

    void Update()
    {
        float v = Input.GetAxis("Vertical");
        float h = Input.GetAxis("Horizontal");
        float speed = moveSpeed * (Input.GetKey(KeyCode.Space) ? sprintMultiplier : 1f);

        if (Mathf.Abs(v) > 0.01f)
        {
            transform.position += transform.forward * (v * speed * Time.deltaTime);
            float dir = v >= 0f ? 1f : -1f;
            transform.Rotate(0f, h * turnSpeed * dir * Time.deltaTime, 0f);
        }

        if (Input.GetMouseButton(1) || Input.GetMouseButton(0))
        {
            yaw += Input.GetAxis("Mouse X") * mouseSensitivity;
            pitch = Mathf.Clamp(pitch - Input.GetAxis("Mouse Y") * mouseSensitivity, 2f, 55f);
        }
        else if (Mathf.Abs(v) > 0.1f)
        {
            yaw = Mathf.LerpAngle(yaw, transform.eulerAngles.y, Time.deltaTime * 4f);
        }

        float scroll = Input.GetAxis("Mouse ScrollWheel");
        if (Mathf.Abs(scroll) > 0.001f)
            camDistance = Mathf.Clamp(camDistance - scroll * 12f, 4.5f, 38f);

        if (camTransform != null)
        {
            Quaternion rot = Quaternion.Euler(pitch, yaw, 0f);
            Vector3 desired = transform.position + rot * new Vector3(0f, 0f, -camDistance) + Vector3.up * camHeight;
            desired.y = Mathf.Max(1.6f, desired.y);
            camTransform.position = Vector3.Lerp(camTransform.position, desired, Time.deltaTime * 10f);
            camTransform.LookAt(transform.position + transform.forward * 14f + Vector3.up * 2.4f);
        }
    }
}
