using System.Collections.Generic;
using UnityEngine;

namespace GandhidhamMetro
{
    /// <summary>
    /// Distance-based spatial chunk streaming with hysteresis for smooth FPS across Gandhidham.
    /// </summary>
    public class WorldChunkStreamer : MonoBehaviour
    {
        public Transform player;
        public float activateRadius = 760f;
        public float deactivateRadius = 860f;

        private readonly List<Transform> _chunks = new List<Transform>();
        private float _timer;

        public void RegisterChunk(Transform chunk)
        {
            if (chunk != null && !_chunks.Contains(chunk))
                _chunks.Add(chunk);
        }

        private void Update()
        {
            if (player == null) return;
            _timer += Time.deltaTime;
            if (_timer < 0.25f) return;
            _timer = 0f;

            Vector3 p = player.position;
            float actSq = activateRadius * activateRadius;
            float deactSq = deactivateRadius * deactivateRadius;

            for (int i = 0; i < _chunks.Count; i++)
            {
                Transform ch = _chunks[i];
                if (ch == null) continue;
                float sq = (ch.position - p).sqrMagnitude;
                if (ch.gameObject.activeSelf && sq > deactSq)
                    ch.gameObject.SetActive(false);
                else if (!ch.gameObject.activeSelf && sq < actSq)
                    ch.gameObject.SetActive(true);
            }
        }
    }
}
