package cl.duoc.barriodigital.admin.service;

import cl.duoc.barriodigital.admin.dto.CreateKafkaTopicDto;
import cl.duoc.barriodigital.admin.dto.KafkaClusterInfoDto;
import cl.duoc.barriodigital.admin.dto.KafkaConsumerGroupDto;
import cl.duoc.barriodigital.admin.dto.KafkaTopicInfoDto;
import cl.duoc.barriodigital.admin.dto.UpdateKafkaTopicDto;

import java.util.List;
import java.util.Map;

public interface KafkaAdminService {
    List<KafkaTopicInfoDto> listTopics();
    void createTopic(CreateKafkaTopicDto dto);
    void updateTopic(String topicName, UpdateKafkaTopicDto dto);
    Map<String, String> getTopicConfig(String topicName);
    void deleteTopic(String topicName);
    List<KafkaConsumerGroupDto> listConsumerGroups();
    KafkaClusterInfoDto getClusterInfo();
}
